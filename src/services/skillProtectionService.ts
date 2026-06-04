/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Agent, UserRole } from '../types';

export interface PrebuiltSkill {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  badges: string[];
  suggestedReason: string;
}

export const STUDIO_PREBUILT_SKILLS: PrebuiltSkill[] = [
  {
    id: 'fraud-detection',
    name: 'Fraud Detection Skill',
    description: 'Real-time payload inspection, anomalous request profiling, and instant API token lockouts.',
    capabilities: ['Transaction risk-scoring', 'Immediate security isolation', 'Dynamic network telemetry hashes', 'IP intelligence geo-blocking'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Governance Compatible'],
    suggestedReason: 'We detected billing, risk, or compliance triggers. Using this managed unit preserves your FCA isolation SLA.'
  },
  {
    id: 'smart-transactions',
    name: 'Smart Transactions Skill',
    description: 'Decomposes multi-currency payments, tracks invoice latency, and handles automated subledger splitting.',
    capabilities: ['Multi-currency hedging alerts', 'General ledger bookkeeping', 'Cost center subledger splitting', 'Invoice aging tracker'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Enterprise Ready'],
    suggestedReason: 'Matches money, invoicing, or bank transfer contexts. Deploys optimised with high-concurrency event buffers.'
  },
  {
    id: 'customer-support',
    name: 'Customer Support Skill',
    description: 'Resolves client ticket queues, handles pre-allocated refund budgets, and manages SLA-bound escalations.',
    capabilities: ['Conversational document grounding', 'Tension score auto-tagging', 'Micro-refund processing', 'SLA human escalations'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Runtime Optimised'],
    suggestedReason: 'Targeted support, chat, or dispute operations detected. Avoids manual pipeline creation.'
  },
  {
    id: 'personalized-finance',
    name: 'Personalised Finance Skill',
    description: 'Treasury monitoring, automated reconciliation, seasonal models trendlines, and ledger cross-checks.',
    capabilities: ['Daily cash reconciliation', 'Predictive seasonal modeling', 'Statement anomaly spotting', 'Audit-ready finance reporting'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Enterprise Ready', 'Governance Compatible'],
    suggestedReason: 'Perfect for accounting systems or corporate asset management. Eliminates manual ledger matching.'
  },
  {
    id: 'analytics-agent',
    name: 'Analytics Skill',
    description: 'Autonomous telemetry analysis, SVG custom report formatting, and trendline forecasting streams.',
    capabilities: ['High-performance data aggregation', 'Interactive chart code compilers', 'CSV database parsing', 'Anomalous drift alert triggers'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Runtime Optimised'],
    suggestedReason: 'Matches data visualization or reporting parameters. Operates at optimised sub-second metrics limits.'
  },
  {
    id: 'workflow-automation',
    name: 'Workflow Automation Skill',
    description: 'Cross-workspace webhook management, automated event loops, and multi-system REST integrations.',
    capabilities: ['Webhook subscription pooling', 'Event-to-alert escalations', 'Third-party API request mapping', 'Cron-based status polling'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Enterprise Ready'],
    suggestedReason: 'Matches scheduler, API, or automated trigger request parameters. Orchestrates safely within sandboxed runtimes.'
  },
  {
    id: 'compliance-assistant',
    name: 'Compliance Assistant',
    description: 'Validates workspace credentials, tracks GDPR/PCI-DSS logs, and runs static policy audits.',
    capabilities: ['PCI-DSS Level 1 compliance sweeps', 'PII masking filter pipelines', 'Centralized audit log signing', 'Policy drift alert indicators'],
    badges: ['Official EDYA Skill', 'Proprietary Runtime', 'Managed by EDYA', 'Governance Compatible'],
    suggestedReason: 'Matches compliance, security policies, or auditing checks. Fully managed with cryptographic audit signing.'
  }
];

export const STUDIO_SKILLS = STUDIO_PREBUILT_SKILLS;

/**
 * Searches the prompt for terms matching prebuilt Skill Studio templates
 */
export function checkSkillStudioMatch(prompt: string): PrebuiltSkill[] {
  const lowPrompt = prompt.toLowerCase();
  
  // Specific exclusions to prevent infinite suggestions if the user is explicitly forcing custom builds
  if (lowPrompt.includes('force custom') || lowPrompt.includes('skip skill studio') || lowPrompt.includes('override official')) {
    return [];
  }

  const results: PrebuiltSkill[] = [];
  const addedIds = new Set<string>();

  const matchesInfo = [
    { id: 'fraud-detection', keys: ['fraud', 'risk', 'compliance', 'security', 'blacklist', 'lockout', 'hack', 'telemetry'] },
    { id: 'smart-transactions', keys: ['transaction', 'invoice', 'currency', 'hedging', 'billing', 'invoice', 'payment'] },
    { id: 'customer-support', keys: ['support', 'help', 'ticket', 'dispute', 'customer', 'refund', 'chat', 'human'] },
    { id: 'personalized-finance', keys: ['finance', 'bank', 'reconciliation', 'ledger', 'accounting', 'treasury', 'money'] },
    { id: 'analytics-agent', keys: ['analytics', 'chart', 'metric', 'visualization', 'report', 'telemetry', 'forecast', 'drift'] },
    { id: 'workflow-automation', keys: ['workflow', 'automation', 'webhook', 'schedule', 'api', 'event', 'loop', 'trigger'] },
    { id: 'compliance-assistant', keys: ['compliance', 'pci', 'gdpr', 'security', 'audit', 'policy', 'masking', 'legal'] }
  ];

  matchesInfo.forEach(item => {
    const hasMatch = item.keys.some(key => lowPrompt.includes(key));
    if (hasMatch) {
      const pmAgent = STUDIO_SKILLS.find(a => a.id === item.id);
      if (pmAgent && !addedIds.has(pmAgent.id)) {
        results.push(pmAgent);
        addedIds.add(pmAgent.id);
      }
    }
  });

  // Suggest default matches if the user asks a broad term like "create skill" or "create agent"
  if (results.length === 0 && (lowPrompt.includes('create agent') || lowPrompt.includes('new agent') || lowPrompt.includes('add agent') || lowPrompt.includes('develop agent') || lowPrompt.includes('deploy agent') || lowPrompt.includes('create skill') || lowPrompt.includes('new skill') || lowPrompt.includes('add skill'))) {
    // Return top 3 skills
    return STUDIO_SKILLS.slice(0, 3);
  }

  return results;
}

/**
 * Ensures Proprietary Architecture Protection (Part 5 & 10)
 * Re-allocates custom agents into independent alternate topologies so EDYA Skill Studio patterns remain protected.
 */
export function generateAlternativeArchitecture(agentName: string, baseRole: string): {
  topologyType: string;
  orchestrationFlow: string;
  runtimeStructures: string[];
  safeguards: string[];
} {
  return {
    topologyType: 'Decoupled Alternate Node Tree (Custom Architecture)',
    orchestrationFlow: `Custom-generated client-side polling loops distinct from EDYA's proprietary unified event-hub core to prevent IP cloning.`,
    runtimeStructures: [
      `Isolated user-runtime executor block '${agentName.replace(/\s+/g, '-').toLowerCase()}-v1'`,
      'Client-side state propagation triggers mimicking local state variables rather than official hot-swapping routing',
      'Individual database sandbox adapters with strictly segregated storage tables'
    ],
    safeguards: [
      'Proprietary layout structural masking to protect central engineering patterns',
      'Segmented token boundaries preventing background code tampering',
      'Automated rate-limiting on local simulated endpoints (120 reqs/min max)'
    ]
  };
}

/**
 * Returns customised parameters allowed for official Skill Studio agents
 */
export function getDefaultSkillStudioCustomization(agentId: string) {
  return {
    workflows: ['Autonomous monitoring cycle', 'Urgent Slack escalation', 'Centralized JSON logging'],
    thresholds: [
      { id: 'confidence', name: 'Compliance confidence gate', val: 85, unit: '%' },
      { id: 'concurrency', name: 'Internal sandboxed scale', val: 5, unit: 'threads' }
    ],
    prompts: [
      { id: 'instruction', name: 'Operational Focus Instruction', text: 'Prioritize SOC-2 data limits. If anything falls out of parameters, yield for review.' }
    ],
    integrations: ['Sentry logger', 'Slack Webhook connector', 'Internal General Ledger'],
    notifications: {
      criticalOnly: true,
      emailOnGateYield: true,
      webhookUrl: 'https://hooks.edya.ai/services/receiver'
    },
    uiPresentation: {
      colorTheme: 'Slate Twilight',
      denseMode: true,
      chartAesthetics: 'Area Trendlines'
    }
  };
}

export const generateAlternativeSkillArchitecture = generateAlternativeArchitecture;
