import { OperationalMetrics, OperationalSummary } from "../types";
import { persistenceService } from "./persistenceService";

/**
 * Analytics Service for operational visibility.
 * Prepared for cloud-scale telemetry and usage insights.
 */
class AnalyticsService {
  private STORAGE_KEY = 'edya_operational_metrics';
  private SUMMARY_KEY = 'edya_operational_summary';

  private currentMetrics: OperationalMetrics = this.getEmptyMetrics();

  private getEmptyMetrics(): OperationalMetrics {
    return {
      timestamp: Date.now(),
      workflowStarts: 0,
      workflowSuccesses: 0,
      workflowFailures: 0,
      avgLatency: 0,
      avgReviewDelay: 0,
      totalSubmissions: 0,
      totalApprovals: 0,
      retrievalUsage: 0,
      apiRequests: 0,
      apiFailures: 0,
      recoveryEvents: 0,
      frictionEvents: 0
    };
  }

  async trackEvent(event: keyof Omit<OperationalMetrics, 'timestamp' | 'avgLatency' | 'avgReviewDelay'>, value: number = 1) {
    this.currentMetrics[event] = (this.currentMetrics[event] as number) + value;
    await this.persist();
  }

  async trackLatency(latency: number) {
    const total = this.currentMetrics.apiRequests;
    const currentAvg = this.currentMetrics.avgLatency;
    this.currentMetrics.avgLatency = ((currentAvg * (total - 1)) + latency) / total;
    await this.persist();
  }

  async trackReviewDelay(delayMs: number) {
    const total = this.currentMetrics.totalApprovals;
    const currentAvg = this.currentMetrics.avgReviewDelay;
    this.currentMetrics.avgReviewDelay = ((currentAvg * (total - 1)) + delayMs) / total;
    await this.persist();
  }

  private async persist() {
    // In a real cloud environment, this would push to a time-series DB or log stream
    const history = await this.getHistory();
    const now = Date.now();
    
    // Aggregate by operational interval
    if (history.length > 0 && now - history[history.length - 1].timestamp < 3600000) {
      history[history.length - 1] = { ...this.currentMetrics, timestamp: now };
    } else {
      history.push({ ...this.currentMetrics, timestamp: now });
      // Keep last 48h
      if (history.length > 48) history.shift();
    }
    
    await persistenceService.saveUIState(this.STORAGE_KEY, history);
  }

  async getHistory(): Promise<OperationalMetrics[]> {
    return await persistenceService.getUIState<OperationalMetrics[]>(this.STORAGE_KEY) || [];
  }

  async getSummary(): Promise<OperationalSummary> {
    const history = await this.getHistory();
    const latest = history[history.length - 1] || this.getEmptyMetrics();
    
    // Derived operational summary
    return {
      activeProjects: 0, // Should be fetched from persistenceService.listProjects
      activeWorkflows: latest.workflowStarts - latest.workflowSuccesses - latest.workflowFailures,
      bottlenecks: latest.avgReviewDelay > 3600000 ? ['High Approval Latency'] : [],
      lastUpdate: latest.timestamp,
      healthScore: this.calculateHealth(latest)
    };
  }

  private calculateHealth(metrics: OperationalMetrics): number {
    if (metrics.apiRequests === 0) return 100;
    const failureRate = metrics.apiFailures / metrics.apiRequests;
    const workflowFailureRate = metrics.workflowStarts > 0 ? metrics.workflowFailures / metrics.workflowStarts : 0;
    
    let score = 100;
    score -= failureRate * 200;
    score -= workflowFailureRate * 300;
    score -= (metrics.avgLatency > 500 ? 10 : 0);
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }
}

export const analyticsService = new AnalyticsService();
