/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SandboxSecuritySpec {
  restrictAllExternalNetworkPackets: boolean;
  isolatedVolumePath: string;
  maxMemoryAllocatedMb: number;
}
