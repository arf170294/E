/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DeploymentConfigBlueprint {
  id: string;
  name: string;
  targetPlatform: 'docker-compose' | 'kubernetes-helm' | 'bare-metal';
  vLLMClusterServiceSchema: string;
}
