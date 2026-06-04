/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LoadBalancerPolicy {
  policyType: 'round-robin' | 'lowest-latency' | 'vram-overhead';
  maxRetriesAllowed: number;
}
