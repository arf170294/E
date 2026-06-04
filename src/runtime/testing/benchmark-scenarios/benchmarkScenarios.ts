/**
 * AGENT BENCHMARKING SYSTEM
 * Assesses planning, front-end and back-end synthesis, QA detection,
 * orchestration efficiency, and governance compliance capabilities against standard baselines.
 */

export interface AgentBenchmarkScore {
  agentId: string;
  agentName: string;
  planningQuality: number;        // 0 - 100
  frontendGenQuality: number;     // 0 - 100
  backendGenQuality: number;      // 0 - 100
  qaDetectionQuality: number;     // 0 - 100
  orchestrationEfficiency: number;// 0 - 100
  deploymentReadiness: number;    // 0 - 100
  simulationReliability: number;  // 0 - 100
  governanceCompliance: number;   // 0 - 100
  overallBenchmarkScore: number;  // Average
}

export class AgentBenchmarkEvaluator {
  private static instance: AgentBenchmarkEvaluator;
  
  private baselineScores: Map<string, AgentBenchmarkScore> = new Map();

  private constructor() {
    this.bootstrapBaselineScores();
  }

  static getInstance(): AgentBenchmarkEvaluator {
    if (!AgentBenchmarkEvaluator.instance) {
      AgentBenchmarkEvaluator.instance = new AgentBenchmarkEvaluator();
    }
    return AgentBenchmarkEvaluator.instance;
  }

  private bootstrapBaselineScores() {
    // Planner
    this.baselineScores.set('planner-agent', {
      agentId: 'planner-agent',
      agentName: 'Planner Agent',
      planningQuality: 96,
      frontendGenQuality: 40,
      backendGenQuality: 65,
      qaDetectionQuality: 80,
      orchestrationEfficiency: 92,
      deploymentReadiness: 75,
      simulationReliability: 88,
      governanceCompliance: 95,
      overallBenchmarkScore: 78.8
    });

    // Frontend
    this.baselineScores.set('frontend-agent', {
      agentId: 'frontend-agent',
      agentName: 'Frontend Agent',
      planningQuality: 70,
      frontendGenQuality: 98,
      backendGenQuality: 45,
      qaDetectionQuality: 72,
      orchestrationEfficiency: 85,
      deploymentReadiness: 88,
      simulationReliability: 90,
      governanceCompliance: 94,
      overallBenchmarkScore: 80.3
    });

    // Backend
    this.baselineScores.set('backend-agent', {
      agentId: 'backend-agent',
      agentName: 'Backend Agent',
      planningQuality: 78,
      frontendGenQuality: 42,
      backendGenQuality: 95,
      qaDetectionQuality: 75,
      orchestrationEfficiency: 82,
      deploymentReadiness: 94,
      simulationReliability: 89,
      governanceCompliance: 92,
      overallBenchmarkScore: 80.9
    });

    // Validation
    this.baselineScores.set('validation-agent', {
      agentId: 'validation-agent',
      agentName: 'Validation Agent',
      planningQuality: 82,
      frontendGenQuality: 50,
      backendGenQuality: 75,
      qaDetectionQuality: 98,
      orchestrationEfficiency: 88,
      deploymentReadiness: 90,
      simulationReliability: 95,
      governanceCompliance: 98,
      overallBenchmarkScore: 84.5
    });

    // Governance
    this.baselineScores.set('governance-agent', {
      agentId: 'governance-agent',
      agentName: 'Governance Agent',
      planningQuality: 85,
      frontendGenQuality: 45,
      backendGenQuality: 60,
      qaDetectionQuality: 85,
      orchestrationEfficiency: 80,
      deploymentReadiness: 85,
      simulationReliability: 92,
      governanceCompliance: 100, // Policy compliance master
      overallBenchmarkScore: 79.0
    });
  }

  getAgentBenchmarkScore(agentId: string): AgentBenchmarkScore {
    return this.baselineScores.get(agentId) || {
      agentId,
      agentName: 'Unregistered Custom Agent',
      planningQuality: 50,
      frontendGenQuality: 50,
      backendGenQuality: 50,
      qaDetectionQuality: 50,
      orchestrationEfficiency: 50,
      deploymentReadiness: 50,
      simulationReliability: 50,
      governanceCompliance: 50,
      overallBenchmarkScore: 50.0
    };
  }

  getBenchmarkScoresList(): AgentBenchmarkScore[] {
    return Array.from(this.baselineScores.values());
  }

  /**
   * Run a simulation pass to calculate a live perturbed benchmark score for an agent
   * depending on the stability of connection routes, resource ceilings, and thread load.
   */
  evaluateLiveAgentBenchmark(agentId: string, currentThreadLoadPercent: number, resourceCeilingVariance: number): AgentBenchmarkScore {
    const base = this.getAgentBenchmarkScore(agentId);
    
    // Concurrency load degrades planning & orchestration speed
    const loadDegradation = currentThreadLoadPercent > 70 ? (currentThreadLoadPercent - 70) * 0.25 : 0;
    
    // Resource variance affects generation quality and simulation reliability
    const varianceDegradation = resourceCeilingVariance > 10 ? resourceCeilingVariance * 0.35 : 0;

    const livePlanning = Math.max(20, Math.min(100, Math.round(base.planningQuality - loadDegradation)));
    const liveFrontend = Math.max(20, Math.min(100, Math.round(base.frontendGenQuality - varianceDegradation)));
    const liveBackend = Math.max(20, Math.min(100, Math.round(base.backendGenQuality - varianceDegradation)));
    const liveQa = Math.max(20, Math.min(100, Math.round(base.qaDetectionQuality - loadDegradation * 0.5)));
    const liveOrch = Math.max(20, Math.min(100, Math.round(base.orchestrationEfficiency - loadDegradation * 1.5)));
    const liveDeploy = Math.max(20, Math.min(100, Math.round(base.deploymentReadiness - varianceDegradation * 0.5)));
    const liveSim = Math.max(20, Math.min(100, Math.round(base.simulationReliability - varianceDegradation * 0.8)));
    const liveGov = Math.max(50, Math.min(100, Math.round(base.governanceCompliance))); // Governance rules are strictly enforced regardless of sandbox noise

    const overall = parseFloat(((livePlanning + liveFrontend + liveBackend + liveQa + liveOrch + liveDeploy + liveSim + liveGov) / 8).toFixed(1));

    return {
      agentId,
      agentName: base.agentName,
      planningQuality: livePlanning,
      frontendGenQuality: liveFrontend,
      backendGenQuality: liveBackend,
      qaDetectionQuality: liveQa,
      orchestrationEfficiency: liveOrch,
      deploymentReadiness: liveDeploy,
      simulationReliability: liveSim,
      governanceCompliance: liveGov,
      overallBenchmarkScore: overall
    };
  }
}
