/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelCapability } from '../../runtime/model-routing/capability-registry/capabilityRegistry';

export class CapabilityResolver {
  private static instance: CapabilityResolver;

  private constructor() {}

  static getInstance(): CapabilityResolver {
    if (!CapabilityResolver.instance) {
      CapabilityResolver.instance = new CapabilityResolver();
    }
    return CapabilityResolver.instance;
  }

  /**
   * Safe mapping from arbitrary user words or ecosystem tag values into strict ModelCapability types.
   */
  resolveUserTagsToSystemCapabilities(tags: string[]): ModelCapability[] {
    const validCaps: Set<ModelCapability> = new Set();

    tags.forEach(tag => {
      const normalized = tag.toLowerCase().trim();
      if (normalized.includes('code') || normalized.includes('write')) {
        validCaps.add('coding');
      }
      if (normalized.includes('debug') || normalized.includes('fix')) {
        validCaps.add('debugging');
      }
      if (normalized.includes('reason') || normalized.includes('logic') || normalized.includes('explain')) {
        validCaps.add('reasoning');
      }
      if (normalized.includes('stream') || normalized.includes('speed')) {
        validCaps.add('low-latency-inference');
      }
      if (normalized.includes('off') || normalized.includes('offline') || normalized.includes('local')) {
        validCaps.add('local-offline-support');
      }
      if (normalized.includes('multimodal') || normalized.includes('image') || normalized.includes('vision')) {
        validCaps.add('multimodal-capability');
      }
      if (normalized.includes('context') || normalized.includes('long')) {
        validCaps.add('long-context-support');
      }
      if (normalized.includes('orchestr') || normalized.includes('agent')) {
        validCaps.add('orchestration-reasoning');
      }
    });

    // Provide default fallback if everything is custom
    if (validCaps.size === 0) {
      validCaps.add('coding');
    }

    return Array.from(validCaps);
  }
}
