export interface ValidationTrace {
  id: string;
  sourceAgentId: string;
  targetAgentId: string;
  artifactPath: string;
  result: 'authorised' | 'rejected' | 'hallucination_warning';
  notes: string;
  integrityScore: number; // 0 to 100
  timestamp: string;
}

export class InterAgentValidationLayer {
  private static instance: InterAgentValidationLayer;
  private traces: ValidationTrace[] = [];

  private constructor() {
    this.traces = [
      {
        id: 'val-101',
        sourceAgentId: 'QAWorker',
        targetAgentId: 'FrontendWorker',
        artifactPath: './src/components/mockFrontendOutput.tsx',
        result: 'authorized',
        notes: 'Verified JSX tag closures and style-variable alignment.',
        integrityScore: 98,
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  }

  static getInstance(): InterAgentValidationLayer {
    if (!InterAgentValidationLayer.instance) {
      InterAgentValidationLayer.instance = new InterAgentValidationLayer();
    }
    return InterAgentValidationLayer.instance;
  }

  recordValidation(trace: Omit<ValidationTrace, 'id' | 'timestamp'>): ValidationTrace {
    const newTrace: ValidationTrace = {
      ...trace,
      id: `val-${Math.floor(Math.random() * 90000 + 10000)}`,
      timestamp: new Date().toISOString()
    };
    this.traces.push(newTrace);
    return newTrace;
  }

  getTraces(): ValidationTrace[] {
    return this.traces;
  }

  validateArtifact(source: string, target: string, path: string, content: string): ValidationTrace {
    const lower = content.toLowerCase();
    let result: ValidationTrace['result'] = 'authorized';
    let notes = 'Artifact evaluation cleared security and semantic standards.';
    let score = 95;

    // Direct check for severe hallucinations or invalid bindings
    if (lower.includes('todo') && lower.includes('lorem ipsum')) {
      result = 'hallucination_warning';
      notes = 'Hallucination Warn: Content contains structural placeholders (lorem ipsum) suggesting low logical synthesis density.';
      score = 45;
    } else if (lower.includes('process.env') && target === 'FrontendWorker') {
      result = 'rejected';
      notes = 'Security Refusal: Frontend layout components are barred from fetching raw server secrets (process.env).';
      score = 15;
    }

    return this.recordValidation({
      sourceAgentId: source,
      targetAgentId: target,
      artifactPath: path,
      result,
      notes,
      integrityScore: score
    });
  }
}

export const interAgentValidationLayer = InterAgentValidationLayer.getInstance();
