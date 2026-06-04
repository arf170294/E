export type ToolCategory = 'search' | 'weather' | 'places' | 'news' | 'finance' | 'crypto' | 'scraping' | 'extraction' | 'database' | 'GitHub' | 'code execution' | 'API' | string;
export type ToolVisibility = 'public' | 'admin_only';
export type ToolStatus = 'healthy' | 'degraded' | 'down' | 'unconfigured';

export interface Tool {
  id: string;
  name: string;
  description?: string;
  category?: ToolCategory;
  provider?: string;
  enabled?: boolean;
  visibility?: ToolVisibility;
  authType?: 'api_key' | 'bearer' | 'none' | string;
  apiKeyEnvName?: string;
  hasKey?: boolean; // Server-side check
  rateLimits?: {
    requestsPerDay: number;
    requestsPerMin: number;
  };
  usage?: {
    count: number;
    lastUsed?: number;
    errors: number;
  };
  health?: ToolStatus;
  permissionsLevel?: string;
  state?: any;
  endpointStatus?: string;
  runtimeCompatibility?: string[];
  assignedAgentsCount?: number;
}

export interface ToolCallRequest {
  toolId: string;
  parameters: Record<string, any>;
}

export interface ToolCallResponse {
  success: boolean;
  data?: any;
  error?: string;
  latency: number;
}
