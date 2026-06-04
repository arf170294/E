import { PackageTrustMetric } from "./types";

export class PackageTrustGovernor {
  /**
   * Evaluates overall dependency safety of connected assets.
   */
  static evaluateTrustScore(metrics: PackageTrustMetric[]): number {
    if (metrics.length === 0) return 100;
    const sum = metrics.reduce((acc, curr) => acc + curr.overallScore, 0);
    return Math.round(sum / metrics.length);
  }

  static isTrustworthy(score: number): boolean {
    return score >= 60;
  }
}
