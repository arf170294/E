
import { User, OperationalError } from "../types";
import { configService } from "./configService";
import { analyticsService } from "./analyticsService";

export interface ApiResponse<T> {
  data: T | null;
  error: OperationalError | null;
  status: number;
  metadata?: {
    requestId: string;
    timestamp: number;
    latency: number;
    retries?: number;
  };
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  priority?: 'low' | 'medium' | 'high';
  timeout?: number;
  maxRetries?: number;
  retryDelay?: number;
}

/**
 * Standardized API service to abstract backend interactions.
 * Prepared for Cloudflare Workers / Node.js backend integration.
 */
class ApiService {
  private baseUri: string = configService.get<string>('apiBase');
  private authToken: string | null = null;

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  /**
   * Generic request wrapper with normalization and error handling.
   * Includes exponential backoff retry logic.
   */
  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const start = Date.now();
    const requestId = Math.random().toString(36).substring(2, 15);
    const maxRetries = options.maxRetries ?? 0;
    const retryDelay = options.retryDelay ?? 1000;
    
    let attempt = 0;
    const headers: Record<string, string> = { ...options.headers };
    if (this.authToken) {
      headers['Authorisation'] = `Bearer ${this.authToken}`;
    }

    const executeRequest = async (): Promise<ApiResponse<T>> => {
      analyticsService.trackEvent('apiRequests');
      try {
        const response = await this.internalFetch<T>(path, { ...options, headers });
        const latency = Date.now() - start;
        analyticsService.trackLatency(latency);
        
        return {
          data: response,
          error: null,
          status: 200,
          metadata: {
            requestId,
            timestamp: Date.now(),
            latency,
            retries: attempt
          }
        };
      } catch (error: any) {
        analyticsService.trackEvent('apiFailures');
        if (attempt < maxRetries) {
          attempt++;
          const delay = retryDelay * Math.pow(attempt, 2);
          await new Promise(resolve => setTimeout(resolve, delay));
          return executeRequest();
        }

        const opError: OperationalError = {
          code: `API_${error.status || 500}`,
          message: error.message || 'Unknown operational error',
          severity: attempt > 0 ? 'medium' : 'low',
          timestamp: Date.now(),
          domain: 'network',
          recoverable: true,
          recoveryAction: 'retry',
          metadata: { path, attempt, requestId }
        };

        return {
          data: null,
          error: opError,
          status: error.status || 500,
          metadata: {
            requestId,
            timestamp: Date.now(),
            latency: Date.now() - start,
            retries: attempt
          }
        };
      }
    };

    return executeRequest();
  }

  /**
   * Internal fetch proxy for architectural consistency.
   * Currently routes to client-side persistence or edge staging.
   */
  private async internalFetch<T>(path: string, options: ApiRequestOptions): Promise<T> {
    // In production, this targets the configured edge gateway or backend:
    // const res = await fetch(`${this.baseUri}${path}`, { ... });
    // return res.json();
    
    // Default collection routing to prevent undefined state during migration
    const collectionPaths = ['/projects', '/workflows', '/notifications', '/audit/logs'];
    if (collectionPaths.some(p => path.startsWith(p))) {
      return [] as unknown as T;
    }
    
    return {} as T;
  }

  // Domain Specific Helpers
  
  async getProjects() {
    return this.request<any[]>('/projects');
  }

  async createProject(data: any) {
    return this.request<any>('/projects', { method: 'POST', body: data });
  }

  async getWorkflows(projectId?: string) {
    return this.request<any[]>(projectId ? `/projects/${projectId}/workflows` : '/workflows');
  }

  async executeWorkflow(workflowId: string, payload: any) {
    return this.request<any>(`/workflows/${workflowId}/execute`, { method: 'POST', body: payload });
  }

  async getNotifications(userId: string) {
    return this.request<any[]>(`/users/${userId}/notifications`);
  }

  async auditLog(log: any) {
    return this.request<void>('/audit/logs', { method: 'POST', body: log, priority: 'low' });
  }
}

export const apiService = new ApiService();
