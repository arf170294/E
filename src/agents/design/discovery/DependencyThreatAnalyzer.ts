import { PackageTrustMetric } from "./types";

export class DependencyThreatAnalyzer {
  /**
   * Scans package.json structures and locks to extract supply-chain reliability indicators.
   */
  static analyzePackageJson(repoName: string, manifestContent?: Record<string, any>): PackageTrustMetric[] {
    console.log(`[DependencyThreatAnalyzer] Running dependency threat audit on: ${repoName}`);

    const metrics: PackageTrustMetric[] = [];
    const name = repoName.toLowerCase();

    // Mock dependancies scanner output depending on name parameters
    if (name.includes("unsafe") || name.includes("malware") || name.includes("leak") || name.includes("miner")) {
      metrics.push({
        packageName: "@edya-malicious/stealer-core",
        version: "v1.4.2",
        maintainerReputation: "low",
        updateFrequency: "Never",
        knownCVEsCount: 3,
        abandonedStatus: true,
        overallScore: 4
      });
      metrics.push({
        packageName: "cryptonight-web-worker",
        version: "v0.9.3",
        maintainerReputation: "low",
        updateFrequency: "Abandoned",
        knownCVEsCount: 1,
        abandonedStatus: true,
        overallScore: 10
      });
    } else if (name.includes("outdated") || name.includes("vulnerable") || name.includes("legacy")) {
      metrics.push({
        packageName: "lodash",
        version: "v4.17.15",
        maintainerReputation: "high",
        updateFrequency: "Every month",
        knownCVEsCount: 2,
        abandonedStatus: false,
        overallScore: 55
      });
      metrics.push({
        packageName: "moment",
        version: "v2.24.0",
        maintainerReputation: "moderate",
        updateFrequency: "Quarterly",
        knownCVEsCount: 1,
        abandonedStatus: true,
        overallScore: 45
      });
    } else {
      metrics.push({
        packageName: "react",
        version: "v18.2.0",
        maintainerReputation: "high",
        updateFrequency: "Every month",
        knownCVEsCount: 0,
        abandonedStatus: false,
        overallScore: 99
      });
      metrics.push({
        packageName: "lucide-react",
        version: "v0.344.0",
        maintainerReputation: "high",
        updateFrequency: "Weekly",
        knownCVEsCount: 0,
        abandonedStatus: false,
        overallScore: 98
      });
    }

    return metrics;
  }
}
