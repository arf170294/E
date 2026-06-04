/**
 * SECURITY ORCHESTRATION & THROTTLING
 * Prevent circular orchestration recursion (agent storms), manage concurrency,
 * implement watchdog systems, run timeouts, and provide a master emergency safety switch.
 */

export interface OrchestrationSession {
  sessionId: string;
  agentId: string;
  depth: number; // Recursion depth
  startedAt: number;
  lastActive: number;
  concurrencyCount: number;
}

export class SecurityOrchestrator {
  private static instance: SecurityOrchestrator;

  private activeSessions = new Map<string, OrchestrationSession>();
  private globalCircuitBreakerTripped = false;
  private maxDepthLimit = 10; // Prevent infinite runaway loops
  private maxConcurrencyLimit = 25;

  private constructor() {}

  static getInstance(): SecurityOrchestrator {
    if (!SecurityOrchestrator.instance) {
      SecurityOrchestrator.instance = new SecurityOrchestrator();
    }
    return SecurityOrchestrator.instance;
  }

  /**
   * Safe registration of an agent process or execution task
   */
  registerExecution(sessionId: string, agentId: string): { success: boolean; error?: string } {
    if (this.globalCircuitBreakerTripped) {
      return { success: false, error: "[EMERGENCY SAFETY] Platform execution system is currently locked by a Global Circuit Breaker event." };
    }

    const existing = this.activeSessions.get(sessionId);

    if (existing) {
      // Check for deep agent-to-agent storms or loops
      if (existing.depth >= this.maxDepthLimit) {
        this.tripCircuitBreaker(`Infinite looping alert on Agent ${agentId} inside Session ${sessionId}`);
        return { success: false, error: `[Loop Guard Intervention] Target execution depth exceeded safe boundaries. Maximum recursive depth: ${this.maxDepthLimit}` };
      }

      existing.depth += 1;
      existing.concurrencyCount += 1;
      existing.lastActive = Date.now();

      if (existing.concurrencyCount > this.maxConcurrencyLimit) {
        return { success: false, error: `[Concurrency Blocked] Runaway concurrency threshold matched: ${existing.concurrencyCount}` };
      }
    } else {
      this.activeSessions.set(sessionId, {
        sessionId,
        agentId,
        depth: 1,
        startedAt: Date.now(),
        lastActive: Date.now(),
        concurrencyCount: 1
      });
    }

    return { success: true };
  }

  /**
   * Release or update registration
   */
  completeExecution(sessionId: string) {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      if (session.concurrencyCount > 1) {
        session.concurrencyCount -= 1;
      } else {
        this.activeSessions.delete(sessionId);
      }
    }
  }

  /**
   * Watchdog sweeper - clear stalled or timed-out orchestrations
   */
  sweepStaleSessions(maxAgeMs = 300000) {
    const now = Date.now();
    for (const [key, session] of this.activeSessions.entries()) {
      if (now - session.lastActive > maxAgeMs) {
        this.activeSessions.delete(key);
        console.log(`[Watchdog] Terminated stalled orchestration session ${key}`);
      }
    }
  }

  /**
   * Triggers a fast recovery or shutdown
   */
  tripCircuitBreaker(reason: string) {
    this.globalCircuitBreakerTripped = true;
    console.warn(`[EMERGENCY CRITICAL BREAK] EDYA Platform Circuit Breaker activated: ${reason}`);
  }

  resetCircuitBreaker() {
    this.globalCircuitBreakerTripped = false;
    this.activeSessions.clear();
  }

  isEmergencyTripped(): boolean {
    return this.globalCircuitBreakerTripped;
  }

  getActiveSessions(): OrchestrationSession[] {
    return Array.from(this.activeSessions.values());
  }
}
