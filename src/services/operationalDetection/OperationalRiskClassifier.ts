import { OperationalRiskLevel, DetectionSeverity } from './types';

export class OperationalRiskClassifier {
  /**
   * Translates common issue signatures into strict EDYA risk levels
   */
  public static classifyIssue(signature: string): { riskLevel: OperationalRiskLevel; severity: DetectionSeverity } {
    const text = signature.toLowerCase();

    // CRITICAL SIGNATURES
    if (
      text.includes('recovery failure') || 
      text.includes('sandbox isolation breach') || 
      text.includes('queue corruption') ||
      text.includes('execution corruption') ||
      text.includes('runtime execution corruption')
    ) {
      return { riskLevel: 'CRITICAL', severity: 'critical' };
    }

    // HIGH SIGNATURES
    if (
      text.includes('session contamination') ||
      text.includes('orchestration conflict') ||
      text.includes('ownership collision') ||
      text.includes('execution lock inconsistency') ||
      text.includes('lock inconsistency') ||
      text.includes('duplicate ownership')
    ) {
      return { riskLevel: 'HIGH', severity: 'error' };
    }

    // MEDIUM SIGNATURES
    if (
      text.includes('websocket duplication') ||
      text.includes('subscription fragmentation') ||
      text.includes('memory pressure') ||
      text.includes('preview instability') ||
      text.includes('websocket instability')
    ) {
      return { riskLevel: 'MEDIUM', severity: 'warning' };
    }

    // LOW SIGNATURES (default fallback)
    // stale assets, duplicate helpers, unused previews
    return { riskLevel: 'LOW', severity: 'info' };
  }
}
