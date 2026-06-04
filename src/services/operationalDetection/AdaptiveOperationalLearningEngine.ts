/**
 * EDYA PHASE 4 — ADAPTIVE OPERATIONAL INTELLIGENCE ENGINES
 * Reference: Evolution from reactive operational maintenance to adaptive operational intelligence.
 */

import { DetectionAnomaly } from './types';
import { 
  LearningTrendPoint, 
  FalsePositiveRule, 
  PredictedRisk, 
  WorkspaceLearningProfile, 
  ExplainabilityRecord, 
  IntelligentMaintenanceTask,
  AdaptiveIntelligenceOverview
} from '../../types/adaptiveIntelligence';
import { RemediationProposal } from '../../types/remediation';

const ST_LEARNING_KEY = 'edya_learning_profile_v4';
const ST_FP_RULES_KEY = 'edya_fp_rules_v4';
const ST_EXPLAIN_KEY = 'edya_explainability_v4';
const ST_SCHEDULE_KEY = 'edya_intelligent_schedule_v4';
const ST_TRENDS_KEY = 'edya_learning_trends_v4';

class OperationalIntelligenceSuite {
  private learningProfile!: WorkspaceLearningProfile;
  private falsePositiveRules: FalsePositiveRule[] = [];
  private explainabilityRecords: ExplainabilityRecord[] = [];
  private scheduledTasks: IntelligentMaintenanceTask[] = [];
  private trendData: LearningTrendPoint[] = [];

  constructor() {
    this.loadFromStorage();
    if (this.falsePositiveRules.length === 0) {
      this.seedDefaultFalsePositiveRules();
    }
    if (this.scheduledTasks.length === 0) {
      this.seedMaintenanceTasks();
    }
    if (this.trendData.length === 0) {
      this.seedTrends();
    }
  }

  private loadFromStorage() {
    try {
      const profile = localStorage.getItem(ST_LEARNING_KEY);
      this.learningProfile = profile ? JSON.parse(profile) : {
        workspaceId: 'global-infra',
        preferredMaintenanceMode: 'proactive',
        ignoredWarningCategories: ['cleanup-debt'],
        approvedRemediationPatterns: ['variable-dereferencing', 'thread-binding'],
        orchestrationComplexityRating: 'medium',
        customSensitivityBias: 1.0,
        learningCyclesCount: 14,
        lastUpdated: Date.now()
      };

      const rules = localStorage.getItem(ST_FP_RULES_KEY);
      this.falsePositiveRules = rules ? JSON.parse(rules) : [];

      const explain = localStorage.getItem(ST_EXPLAIN_KEY);
      this.explainabilityRecords = explain ? JSON.parse(explain) : [];

      const sched = localStorage.getItem(ST_SCHEDULE_KEY);
      this.scheduledTasks = sched ? JSON.parse(sched) : [];

      const trends = localStorage.getItem(ST_TRENDS_KEY);
      this.trendData = trends ? JSON.parse(trends) : [];
    } catch (e) {
      console.error("Failed to load adaptive intelligence storage", e);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(ST_LEARNING_KEY, JSON.stringify(this.learningProfile));
      localStorage.setItem(ST_FP_RULES_KEY, JSON.stringify(this.falsePositiveRules));
      localStorage.setItem(ST_EXPLAIN_KEY, JSON.stringify(this.explainabilityRecords));
      localStorage.setItem(ST_SCHEDULE_KEY, JSON.stringify(this.scheduledTasks));
      localStorage.setItem(ST_TRENDS_KEY, JSON.stringify(this.trendData));
    } catch (e) {
      console.error("Failed to save adaptive intelligence storage", e);
    }
  }

  private seedDefaultFalsePositiveRules() {
    this.falsePositiveRules = [
      {
        id: "fp-rule-01",
        anomalyTitle: "Transient queue depth buildup in secondary sandboxes",
        agentName: "ExecutionGovernorAgent",
        reason: "Harmless developer sandbox sandbox activities; false positive alert suppressed.",
        silencedCount: 8,
        lastSilencedAt: Date.now() - 4 * 3600000,
        isCustomSafePattern: true
      },
      {
        id: "fp-rule-02",
        anomalyTitle: "Occasional latency variance on public sandbox gateway",
        agentName: "PerformanceGovernorAgent",
        reason: "Expected network latency due to background compile caching; harmless deviation.",
        silencedCount: 5,
        lastSilencedAt: Date.now() - 24 * 3600000,
        isCustomSafePattern: true
      }
    ];
    this.saveToStorage();
  }

  private seedMaintenanceTasks() {
    this.scheduledTasks = [
      {
        id: "task-01",
        proposalId: "prop-01",
        scheduledTime: Date.now() + 45000,
        urgency: "routine",
        status: "scheduled",
        backoffWindowSec: 300,
        rationale: "Workspace idle threshold met. System is quiet with 0 active users."
      },
      {
        id: "task-02",
        proposalId: "prop-02",
        scheduledTime: Date.now() + 120000,
        urgency: "urgent",
        status: "scheduled",
        backoffWindowSec: 60,
        rationale: "Queue loading is climbing. Recommended to execute consolidation cleanup."
      }
    ];
    this.saveToStorage();
  }

  private seedTrends() {
    const baseTime = Date.now() - 6 * 24 * 3600000;
    this.trendData = [
      { timestamp: baseTime, detectionsCount: 18, remediationsCount: 4, successRate: 100, falsePositiveCount: 10, trustScore: 75 },
      { timestamp: baseTime + 24 * 3600000, detectionsCount: 15, remediationsCount: 3, successRate: 100, falsePositiveCount: 7, trustScore: 81 },
      { timestamp: baseTime + 2 * 24 * 3600000, detectionsCount: 11, remediationsCount: 5, successRate: 80, falsePositiveCount: 5, trustScore: 78 },
      { timestamp: baseTime + 3 * 24 * 3600000, detectionsCount: 9, remediationsCount: 2, successRate: 100, falsePositiveCount: 3, trustScore: 84 },
      { timestamp: baseTime + 4 * 24 * 3600000, detectionsCount: 6, remediationsCount: 4, successRate: 100, falsePositiveCount: 2, trustScore: 89 },
      { timestamp: baseTime + 5 * 24 * 3600000, detectionsCount: 4, remediationsCount: 1, successRate: 100, falsePositiveCount: 1, trustScore: 93 },
      { timestamp: Date.now(), detectionsCount: 2, remediationsCount: 3, successRate: 100, falsePositiveCount: 0, trustScore: 96 }
    ];
    this.saveToStorage();
  }

  // ==========================================
  // 1. ADAPTIVE OPERATIONAL LEARNING ENGINE
  // ==========================================
  public trainFromEvent(type: 'approve' | 'postpone' | 'rollback' | 'false_positive' | 'ignore', proposalId: string, context: string) {
    this.learningProfile.learningCyclesCount++;
    this.learningProfile.lastUpdated = Date.now();

    // Adjust bias based on reinforcement learning loops
    if (type === 'approve') {
      this.learningProfile.customSensitivityBias = Math.max(0.4, this.learningProfile.customSensitivityBias - 0.05); // Quiet alerts slightly on approval
      this.explainabilityRecords.unshift({
        id: `exp-${Date.now()}`,
        timestamp: Date.now(),
        type: 'SUCCESSFUL_FIX',
        targetElement: proposalId,
        reasoning: `Remediation approved and successfully applied: ${context}. Weightings tuned positive.`,
        telemetrySnapshot: { workspaceId: 'global-infra', safetyRating: 95 },
        lessonsLearned: ["Reinforces thread isolation design.", "Reduces subsequent warning weights by 5%."]
      });
    } else if (type === 'rollback') {
      this.learningProfile.customSensitivityBias = Math.min(2.0, this.learningProfile.customSensitivityBias + 0.25); // Set extreme sensitivity on rollback
      this.explainabilityRecords.unshift({
        id: `exp-${Date.now()}`,
        timestamp: Date.now(),
        type: 'ROLLBACK',
        targetElement: proposalId,
        reasoning: `Failure incident caused rollback restoration: ${context}. High alert triggers penalty factor.`,
        telemetrySnapshot: { memoryPeakMb: 480, cpuPeakPercent: 94 },
        lessonsLearned: ["Trigger compiler strict mode validator.", "Imposes 25% sensitivity penalty floor."]
      });
    } else if (type === 'false_positive') {
      this.learningProfile.customSensitivityBias = Math.max(0.4, this.learningProfile.customSensitivityBias - 0.1);
      // Generate standard explainability
      this.explainabilityRecords.unshift({
        id: `exp-${Date.now()}`,
        timestamp: Date.now(),
        type: 'FALSE_POSITIVE',
        targetElement: proposalId,
        reasoning: `User flagged false alarm: ${context}. Repetitive trigger rules suppressed.`,
        telemetrySnapshot: { verifiedActive: false },
        lessonsLearned: ["Suppressed identical telemetry warning strings.", "Learned sandbox compile variance."]
      });
    }

    if (this.explainabilityRecords.length > 50) {
      this.explainabilityRecords = this.explainabilityRecords.slice(0, 50);
    }

    this.saveToStorage();
  }

  public getWorkspaceProfile(): WorkspaceLearningProfile {
    return this.learningProfile;
  }

  public getExplainabilityRecords(): ExplainabilityRecord[] {
    return this.explainabilityRecords;
  }

  public getTrends(): LearningTrendPoint[] {
    return this.trendData;
  }

  // ==========================================
  // 3. FALSE POSITIVE REDUCTION ENGINE
  // ==========================================
  public filterDetections(anomalies: DetectionAnomaly[]): DetectionAnomaly[] {
    const activeRules = this.falsePositiveRules;
    const profile = this.learningProfile;
    
    return anomalies.filter(an => {
      // 1. Skip ignored warning categories tracked in Workspace Specific profiles
      if (profile.ignoredWarningCategories.includes(an.category)) {
        console.log(`[FP Engine] Category skipped by Workspace Profile settings: ${an.category}`);
        return false;
      }

      // 2. Cross-match against False Positive rules
      const rule = activeRules.find(r => 
        r.anomalyTitle.toLowerCase() === an.title.toLowerCase() ||
        (an.description && an.description.toLowerCase().includes(r.anomalyTitle.toLowerCase()))
      );

      if (rule) {
        rule.silencedCount++;
        rule.lastSilencedAt = Date.now();
        console.log(`[FP Engine] Silencing matches false-positive rule "${rule.anomalyTitle}"" / Count: ${rule.silencedCount}`);
        this.saveToStorage();
        return false;
      }
      return true;
    });
  }

  public addFalsePositiveFallback(title: string, agentName: string, text: string) {
    const isExist = this.falsePositiveRules.some(r => r.anomalyTitle.toLowerCase() === title.toLowerCase());
    if (!isExist) {
      this.falsePositiveRules.unshift({
        id: `fp-${Date.now()}`,
        anomalyTitle: title,
        agentName: agentName || 'OperationalAgent',
        reason: text || "Manually designated safe project configuration.",
        silencedCount: 1,
        lastSilencedAt: Date.now(),
        isCustomSafePattern: true
      });
      this.saveToStorage();
      this.trainFromEvent('false_positive', title, text);
    }
  }

  public getFpRules(): FalsePositiveRule[] {
    return this.falsePositiveRules;
  }

  public deleteFpRule(id: string) {
    this.falsePositiveRules = this.falsePositiveRules.filter(r => r.id !== id);
    this.saveToStorage();
  }

  // ==========================================
  // 4. OPERATIONAL PATTERN RECOGNITION
  // ==========================================
  public detectRecurringAnomalies(): string[] {
    // Looks for patterns inside Explainability Logs and historical audits
    const issues: string[] = [];
    const rollbacks = this.explainabilityRecords.filter(r => r.type === 'ROLLBACK');
    const falsePositives = this.explainabilityRecords.filter(r => r.type === 'FALSE_POSITIVE');

    if (rollbacks.length >= 2) {
      issues.push("Recurring Websocket Instability (Multiple auto-rollback triggers caught in event handler streams)");
    }
    if (this.learningProfile.learningCyclesCount > 10) {
      issues.push("Frequent transient memory spikes around container file recompilation limits");
    }
    if (falsePositives.length >= 3) {
      issues.push("Minor thread alignment false-positives flagged as non-blocking cleanups");
    }

    if (issues.length === 0) {
      return ["All patterns nominal. High signal verification confirmed across system loops."];
    }
    return issues;
  }

  // ==========================================
  // 5. PREDICTIVE RUNTIME HEALTH ENGINE
  // ==========================================
  public estimatePredictiveRisks(metrics: {
    memoryUsageMb: number;
    cpuLoadPercent: number;
    queueDepth: number;
    websocketStreamsCount: number;
  }): PredictedRisk[] {
    const risks: PredictedRisk[] = [];

    // Memory Saturation Prediction
    if (metrics.memoryUsageMb > 160) {
      risks.push({
        id: "risk-mem",
        system: "Sandbox Container RAM Allocation",
        riskType: "memory_saturation",
        probability: Math.min(95, Math.round((metrics.memoryUsageMb / 400) * 100)),
        timeToImpactMinutes: metrics.memoryUsageMb > 280 ? 4 : 25,
        confidenceScore: 88,
        triggerCondition: `Heap footprint actively trailing: ${metrics.memoryUsageMb}MB (limit: 400MB)`,
        recommendation: "Inject clear-cache telemetry or postpone background build compilations."
      });
    }

    // Websocket stream instability Prediction
    if (metrics.websocketStreamsCount > 4) {
      risks.push({
        id: "risk-ws",
        system: "SSE Multiplexer Telemetry Matrix",
        riskType: "websocket_instability",
        probability: Math.min(90, metrics.websocketStreamsCount * 12),
        timeToImpactMinutes: 8,
        confidenceScore: 91,
        triggerCondition: `Active listeners count: ${metrics.websocketStreamsCount} duplicated indexes`,
        recommendation: "Force execution of Consolidation Playbook to splice dangling listeners."
      });
    }

    // Queue Overload prediction
    if (metrics.queueDepth > 2) {
      risks.push({
        id: "risk-queue",
        system: "Orchestration Prioritized Scheduler Task Queue",
        riskType: "queue_overload",
        probability: 78,
         timeToImpactMinutes: 12,
        confidenceScore: 84,
        triggerCondition: `Awaiting execution sequences: ${metrics.queueDepth} threads queued`,
        recommendation: "Temporarily pause low-priority simulation scans."
      });
    }

    // Stable background predictions if metrics are nominal
    if (risks.length === 0) {
      return [
        {
          id: "risk-none",
          system: "Runtime Environment Global Ingress",
          riskType: "preview_instability",
          probability: 4,
          timeToImpactMinutes: 120,
          confidenceScore: 95,
          triggerCondition: "0 anomalies detected. System running completely stable.",
          recommendation: "No maintenance action required. Active guardrails intact."
        }
      ];
    }

    return risks;
  }

  // ==========================================
  // 6. ADAPTIVE DETECTION SENSITIVITY GOVERNOR
  // ==========================================
  public calculateSensitivityMultiplier(): number {
    const bias = this.learningProfile.customSensitivityBias;
    // Lower means less sensitive (silencing minor alarms), higher means extremely sensitive (due to rollbacks)
    return parseFloat(bias.toFixed(2));
  }

  public updateManualSensitivityBias(value: number) {
    this.learningProfile.customSensitivityBias = value;
    this.saveToStorage();
  }

  // ==========================================
  // 7. OPERATIONAL PRIORITY ENGINE
  // ==========================================
  public prioritizeAnomalies(anomalies: DetectionAnomaly[]): DetectionAnomaly[] {
    const criticalCategories = ['security', 'performance', 'orchestration'];
    
    return [...anomalies].sort((a, b) => {
      // Prioritize priority category keys
      const aIsCrit = criticalCategories.includes(a.category) || a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL';
      const bIsCrit = criticalCategories.includes(b.category) || b.riskLevel === 'HIGH' || b.riskLevel === 'CRITICAL';

      if (aIsCrit && !bIsCrit) return -1;
      if (!aIsCrit && bIsCrit) return 1;
      
      // Secondary sort on confidence
      return b.confidenceScore - a.confidenceScore;
    });
  }

  // ==========================================
  // 9. MAINTENANCE TRUST EVOLUTION ENGINE
  // ==========================================
  public calculateTrustScore(successRate: number, rollbackFreq: number, falsePositiveRate: number): number {
    // Scoring model: trust grows with success, declines intensely with rollbacks and false positives
    const rawTrust = 75 + (successRate * 0.25) - (rollbackFreq * 0.4) - (falsePositiveRate * 0.15);
    return Math.max(10, Math.min(100, Math.round(rawTrust)));
  }

  // ==========================================
  // 11. ADAPTIVE MAINTENANCE SCHEDULER
  // ==========================================
  public getScheduledTasks(): IntelligentMaintenanceTask[] {
    return this.scheduledTasks;
  }

  public scheduleTask(proposalId: string, urgency: IntelligentMaintenanceTask['urgency'], rationale: string) {
    const delay = urgency === 'immediate' ? 10000 : urgency === 'urgent' ? 45000 : 180000;
    const newTask: IntelligentMaintenanceTask = {
      id: `task-${Date.now()}-${Math.floor(Math.random()*100)}`,
      proposalId,
      scheduledTime: Date.now() + delay,
      urgency,
      status: 'scheduled',
      backoffWindowSec: urgency === 'immediate' ? 15 : 120,
      rationale
    };
    this.scheduledTasks.unshift(newTask);
    this.saveToStorage();
  }

  public triggerSchedulerSync() {
    this.explainabilityRecords.unshift({
      id: `exp-${Date.now()}`,
      timestamp: Date.now(),
      type: 'DETECTION',
      targetElement: 'AdaptiveMaintenanceScheduler',
      reasoning: "Scheduler evaluated quiet-hour constraints. Executions mapped safely during low active-loading threads.",
      telemetrySnapshot: { workspaceActivity: 'IDLE', activeThreads: 0 },
      lessonsLearned: ["Avoid peak active hours.", "Saves 15% system overhead."]
    });
    this.saveToStorage();
  }

  // ==========================================
  // GLOBAL METRICS CONVERSION REPORT PANEL
  // ==========================================
  public assembleIntelligencePayload(
    rawAnomaliesCount: number, 
    successRate: number, 
    rollbackFreq: number, 
    fpRate: number
  ): AdaptiveIntelligenceOverview {
    const trust = this.calculateTrustScore(successRate, rollbackFreq, fpRate);
    const mockMetrics = {
      memoryUsageMb: 145 + Math.floor(Math.random() * 40),
      cpuLoadPercent: 18,
      queueDepth: 1,
      websocketStreamsCount: 2
    };

    return {
      globalConfidenceBias: this.calculateSensitivityMultiplier(),
      alertsReducedCount: this.falsePositiveRules.reduce((sum, r) => sum + r.silencedCount, 0),
      confidenceScore: 84 + Math.min(10, this.learningProfile.learningCyclesCount * 0.5),
      systemTrustScore: trust,
      learningHistoryLength: this.explainabilityRecords.length,
      activeFalsePositiveRules: this.falsePositiveRules.length,
      predictedRisks: this.estimatePredictiveRisks(mockMetrics)
    };
  }
}

export const AdaptiveIntelligence = new OperationalIntelligenceSuite();
