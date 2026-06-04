/**
 * EDYA Multi-Agent Intelligent Foundations
 * Registers micro-agents responsible for diagnosing state, identifying exceptions,
 * optimizing, and isolating execution paths.
 * Prepares the telemetry hooks for 100% developer-controlled verification.
 */

export interface IntelligentAgent {
  id: string;
  name: string;
  role: string;
  scope: string;
  status: 'idle' | 'diagnosing' | 'composing';
  telemetryLoad: number; // 0-100%
  successFactor: number; // %
}

export const REGISTERED_FOUNDATION_AGENTS: IntelligentAgent[] = [
  {
    id: 'runtime-agent',
    name: 'Runtime Agent',
    role: 'Sandbox & Fiber Monitor',
    scope: 'Hydration states, canvas size, DOM mount exceptions tracking',
    status: 'idle',
    telemetryLoad: 12,
    successFactor: 98.6
  },
  {
    id: 'ui-agent',
    name: 'UI Agent',
    role: 'Theme & Token Compliancy Checker',
    scope: 'CSS variable var(--) tracking, light/dark responsive styling verification',
    status: 'idle',
    telemetryLoad: 5,
    successFactor: 99.1
  },
  {
    id: 'refactor-agent',
    name: 'Refactor Agent',
    role: 'Design & Code Modularity Analyst',
    scope: 'Detect large single-file issues, extraction of subcomponents',
    status: 'idle',
    telemetryLoad: 8,
    successFactor: 95.2
  },
  {
    id: 'debug-agent',
    name: 'Debug Agent',
    role: 'Monaco Linter Exception Handler',
    scope: 'Resolves type errors, bracket mismatch, lexical errors',
    status: 'idle',
    telemetryLoad: 15,
    successFactor: 97.4
  },
  {
    id: 'security-agent',
    name: 'Security Agent',
    role: 'Iframe Sandbox Boundary Guard',
    scope: 'Securing script tags, protecting prompt injections, verifying CORS domains',
    status: 'idle',
    telemetryLoad: 4,
    successFactor: 99.9
  },
  {
    id: 'performance-agent',
    name: 'Performance Agent',
    role: 'React Render Loop Optimizer',
    scope: 'Identify infinite re-renders, trace memoizable variables',
    status: 'idle',
    telemetryLoad: 10,
    successFactor: 96.8
  }
];
