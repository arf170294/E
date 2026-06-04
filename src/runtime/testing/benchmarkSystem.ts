/**
 * OPERATIONAL BENCHMARK AND RUNTIME TESTING SYSTEM
 * Singular entry-point connecting all sub-testing domains: Scenario Library,
 * Agent Benchmarking, Model Comparisons, Stress Simulations, and Quality scorecards.
 */

import { ScenarioLibraryRegistry, TestScenarioProfile } from './scenario-library/scenarioLibrary';
import { AgentBenchmarkEvaluator, AgentBenchmarkScore } from './benchmark-scenarios/benchmarkScenarios';
import { ModelPerformanceComparisonSuite, ModelComparisonResult } from './orchestration-tests/orchestrationTests';
import { RuntimeStressAndReconstructionSuite, StressTestScenario, ReconstructionMetrics } from './runtime-stress-tests/runtimeStressTests';
import { RegressionTestingGuard, RegressionTestMetric } from './regression-tests/regressionTests';
import { SimulationBenchmarkEngine, RuntimeQualityIndex } from './simulation-benchmarks/simulationBenchmarks';

export interface UnifiedTestingReport {
  scenarios: TestScenarioProfile[];
  benchmarks: AgentBenchmarkScore[];
  comparisons: ModelComparisonResult[];
  stress: StressTestScenario[];
  reconstruction: ReconstructionMetrics;
  regressions: RegressionTestMetric[];
  quality: RuntimeQualityIndex;
}

export class OperationalBenchmarkSystem {
  private static instance: OperationalBenchmarkSystem;

  private scenarios = ScenarioLibraryRegistry.getInstance();
  private benchmarks = AgentBenchmarkEvaluator.getInstance();
  private comparisons = ModelPerformanceComparisonSuite.getInstance();
  private stress = RuntimeStressAndReconstructionSuite.getInstance();
  private regressions = RegressionTestingGuard.getInstance();
  private quality = SimulationBenchmarkEngine.getInstance();

  private constructor() {}

  static getInstance(): OperationalBenchmarkSystem {
    if (!OperationalBenchmarkSystem.instance) {
      OperationalBenchmarkSystem.instance = new OperationalBenchmarkSystem();
    }
    return OperationalBenchmarkSystem.instance;
  }

  /**
   * Compiles the unified test and benchmark metrics report.
   */
  compileTestingReport(): UnifiedTestingReport {
    return {
      scenarios: this.scenarios.getScenarios(),
      benchmarks: this.benchmarks.getBenchmarkScoresList(),
      comparisons: this.comparisons.getComparisons(),
      stress: this.stress.getStressScenarios(),
      reconstruction: this.stress.getReconstructionMetrics(),
      regressions: this.regressions.executeRegressionEvaluations(),
      quality: this.quality.getCurrentScore()
    };
  }

  /**
   * Refines Live evaluation indices after a diagnostic run.
   */
  evaluateLiveQualityIndex(
    activeThreadCount: number,
    quarantineCount: number,
    blockedAttemptsCount: number,
    regressionFailuresCount: number
  ): RuntimeQualityIndex {
    return this.quality.evaluateLiveQualityIndex(
      activeThreadCount,
      quarantineCount,
      blockedAttemptsCount,
      regressionFailuresCount
    );
  }

  // Getters for specific systems
  getScenarios() { return this.scenarios; }
  getBenchmarks() { return this.benchmarks; }
  getComparisons() { return this.comparisons; }
  getStress() { return this.stress; }
  getRegressions() { return this.regressions; }
  getQuality() { return this.quality; }
}
