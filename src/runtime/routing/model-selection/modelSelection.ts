import { DetailedIntentType, PromptIntentAnalysis } from '../intelligent-routing/intentClassifier';
import { RegisteredModelProfile, CapabilityRegistry } from '../capability-routing/capabilityRegistry';

export class ModelSelection {
  private static instance: ModelSelection;
  private reg = CapabilityRegistry.getInstance();

  static getInstance(): ModelSelection {
    if (!ModelSelection.instance) {
      ModelSelection.instance = new ModelSelection();
    }
    return ModelSelection.instance;
  }

  getSpecializedPool(intent: DetailedIntentType): string[] {
    const models = this.reg.getModels();
    
    // Filter active models, excluding quarantined legacy/blocked paths
    const activeModels = models.filter(m => {
      const modelIdLower = m.modelId.toLowerCase();
      const providerLower = (m.provider || '').toLowerCase();
      const isLegacyBlocked = modelIdLower.includes('legacy-disabled') || 
                       modelIdLower.includes('unsupported') || 
                       modelIdLower.includes('blocked') ||
                       providerLower.includes('legacy-disabled') || 
                       providerLower.includes('unsupported');
      return !isLegacyBlocked && m.lifecycleState !== 'Offline' && m.lifecycleState !== 'Restricted' && !m.isDisabled;
    });
    
    let matched: RegisteredModelProfile[] = [];

    switch (intent) {
      case 'coding':
      case 'debugging':
        // High coding strength
        matched = [...activeModels].sort((a, b) => b.capabilities.codingStrength - a.capabilities.codingStrength);
        break;
      case 'reasoning':
      case 'architecture':
      case 'security':
      case 'orchestration':
        // High reasoning strength and orchestration suitability
        matched = [...activeModels].sort((a, b) => {
          const aScore = a.capabilities.reasoningStrength + (a.capabilities.orchestrationSuitability ? 20 : 0);
          const bScore = b.capabilities.reasoningStrength + (b.capabilities.orchestrationSuitability ? 20 : 0);
          return bScore - aScore;
        });
        break;
      case 'long-context':
        // Maximum context window length
        matched = activeModels.filter(m => m.capabilities.contextLengthLimit >= 128000)
          .sort((a, b) => b.capabilities.contextLengthLimit - a.capabilities.contextLengthLimit);
        if (matched.length === 0) {
          matched = [...activeModels].sort((a, b) => b.capabilities.contextLengthLimit - a.capabilities.contextLengthLimit);
        }
        break;
      case 'multimodal':
        // Multimodal support and high reasoning
        matched = activeModels.filter(m => m.capabilities.multimodalSupport)
          .sort((a, b) => b.capabilities.reasoningStrength - a.capabilities.reasoningStrength);
        if (matched.length === 0) {
          matched = [...activeModels];
        }
        break;
      case 'lightweight':
      case 'conversational':
      default:
        // Prefers fast, high-throughput models with lowest cost
        matched = [...activeModels].sort((a, b) => {
          const aPriority = a.capabilities.throughputProfile + (a.capabilities.costProfile === 'budget' ? 20 : 0);
          const bPriority = b.capabilities.throughputProfile + (b.capabilities.costProfile === 'budget' ? 20 : 0);
          return bPriority - aPriority;
        });
        break;
    }

    const ids = matched.map(m => m.modelId);
    if (ids.length > 0) return ids;

    // Secure fallback anchor to protect boot integrity
    return ['meta/llama-3.1-70b-instruct', 'deepseek-coder-6.7b', 'meta/llama-3.1-8b-instruct'];
  }

  filterPool(candidates: RegisteredModelProfile[], intent: DetailedIntentType): RegisteredModelProfile[] {
    const ids = this.getSpecializedPool(intent);
    const matched = candidates.filter(c => ids.includes(c.modelId));
    if (matched.length > 0) return matched;
    return candidates; // Fallback to all
  }
}
