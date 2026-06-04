import { DesignRepository, SecurityAuditReport, PackageTrustMetric, SynthesisVariant } from "./types";
import { RepositorySecurityScanner } from "./RepositorySecurityScanner";
import { DependencyThreatAnalyzer } from "./DependencyThreatAnalyzer";
import { RepositoryIsolationSandbox } from "./RepositoryIsolationSandbox";
import { DesignVariantSynthesizer } from "./DesignVariantSynthesizer";
import { PackageTrustGovernor } from "./PackageTrustGovernor";
import { DesignSchema } from "../../../types/design";

export interface OrchestratorLog {
  timestamp: string;
  source: string;
  message: string;
  level: 'info' | 'warning' | 'error' | 'success';
}

export interface MultiRepoState {
  repositories: DesignRepository[];
  connectedCount: number;
  scanningRepoId: string | null;
  securityAudits: Record<string, SecurityAuditReport>;
  dependencyMetrics: Record<string, PackageTrustMetric[]>;
  trustScores: Record<string, number>;
  activeVariantId: string | null;
  selectedSchema: DesignSchema | null;
  variants: SynthesisVariant[];
  logs: OrchestratorLog[];
}

export class MultiRepoDesignOrchestrator {
  private state: MultiRepoState;
  private baseSchema: DesignSchema;
  private onStateChange: (state: MultiRepoState) => void;

  constructor(baseSchema: DesignSchema, onStateChange: (state: MultiRepoState) => void) {
    this.baseSchema = baseSchema;
    this.onStateChange = onStateChange;
    this.state = {
      repositories: [
        {
          id: "repo-fed-01",
          name: "edya-enterprise-ui-kit",
          url: "https://github.com/edya-hub/enterprise-ui-kit.git",
          type: "github",
          connectedAt: Date.now() - 3600000 * 2,
          status: "connected",
          riskScore: 0,
          trustScore: 0
        },
        {
          id: "repo-fed-02",
          name: "saas-dashboard-presets",
          url: "https://gitlab.com/edya-saas/dashboard-presets.git",
          type: "gitlab",
          connectedAt: Date.now() - 1800000,
          status: "connected",
          riskScore: 0,
          trustScore: 0
        }
      ],
      connectedCount: 2,
      scanningRepoId: null,
      securityAudits: {},
      dependencyMetrics: {},
      trustScores: {},
      activeVariantId: 'enterprise',
      selectedSchema: null,
      variants: DesignVariantSynthesizer.generateVariants(this.baseSchema),
      logs: []
    };
    this.addLog("system", "MultiRepository Discovery Engine initialised.", "info");
    this.notify();
  }

  private notify() {
    this.onStateChange({ ...this.state });
  }

  public addLog(source: string, message: string, level: 'info' | 'warning' | 'error' | 'success' = 'info') {
    const newLog: OrchestratorLog = {
      timestamp: new Date().toLocaleTimeString(),
      source,
      message,
      level
    };
    this.state.logs = [newLog, ...this.state.logs];
    this.notify();
  }

  /**
   * Safe registration of a new remote design repository
   */
  public connectRepository(name: string, url: string, type: 'github' | 'gitlab' | 'bitbucket' | 'zip' | 'figma' | 'local') {
    const id = `repo-${type}-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newRepo: DesignRepository = {
      id,
      name,
      url,
      type,
      connectedAt: Date.now(),
      status: "connected",
      riskScore: 0,
      trustScore: 0
    };

    this.state.repositories = [...this.state.repositories, newRepo];
    this.state.connectedCount += 1;
    this.addLog("connection", `Repository '${name}' successfully bound to discovery queue.`, "info");
    this.notify();
    
    // Automatically trigger safe sandboxed analysis
    this.scanRepository(id);
  }

  /**
   * Safe Isolated scan of a connected source repository
   */
  public async scanRepository(repoId: string) {
    const repo = this.state.repositories.find(r => r.id === repoId);
    if (!repo) return;

    this.state.scanningRepoId = repoId;
    repo.status = "scanning";
    this.addLog("sandbox", `Spinning virtual isolation container for repository: ${repo.name}`, "info");
    this.notify();

    // 1. Boot Sandboxed Container Environment
    await this.delay(250);
    const sandboxResult = RepositoryIsolationSandbox.spinSandbox(repoId, repo.name);
    this.addLog("sandbox", `Container spun. Isolated Path: ${sandboxResult.isolatedRootPath}`, "success");

    // 2. Perform Heuristic Security Auditing Scan
    await this.delay(350);
    const auditReport = RepositorySecurityScanner.mockScan(repo.name, repo.type, repo.url);
    const riskClassification = RepositorySecurityScanner.getRiskClassification(auditReport);
    this.state.securityAudits[repoId] = auditReport;

    // Save risk scores
    if (riskClassification === 'BLOCKED') {
      repo.status = 'blocked';
      repo.riskScore = 100;
      this.addLog("security", `CRITICAL VULNERABILITY: Repository "${repo.name}" blocked due to malicious payload patterns!`, "error");
    } else if (riskClassification === 'HIGH RISK') {
      repo.status = 'quarantined';
      repo.riskScore = 80;
      this.addLog("security", `Warning: Repository "${repo.name}" quarantined. Needs override signatures.`, "warning");
    } else {
      repo.status = 'clean';
      repo.riskScore = riskClassification === 'MODERATE RISK' ? 55 : riskClassification === 'LOW RISK' ? 25 : 0;
      this.addLog("security", `Scan complete: ${repo.name} classified as ${riskClassification}`, riskClassification === 'SAFE' ? 'success' : 'warning');
    }

    // 3. Dependency Trust Scoring & Analysis
    await this.delay(200);
    const metrics = DependencyThreatAnalyzer.analyzePackageJson(repo.name);
    this.state.dependencyMetrics[repoId] = metrics;
    
    const trustScore = PackageTrustGovernor.evaluateTrustScore(metrics);
    this.state.trustScores[repoId] = trustScore;
    repo.trustScore = trustScore;

    this.addLog("governance", `Dependency Threat Analysis complete. Trust score calculated: ${trustScore}/100`, "success");

    this.state.scanningRepoId = null;
    this.notify();
  }

  /**
   * Choose variant model
   */
  public selectVariant(variantId: string) {
    this.state.activeVariantId = variantId;
    const chosenSchema = DesignVariantSynthesizer.adaptSchemaToVariant(this.baseSchema, variantId);
    this.state.selectedSchema = chosenSchema;
    this.addLog("synthesis", `Active synthesis model swapped: ${variantId.toUpperCase()}`, "info");
    this.notify();
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
