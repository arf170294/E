/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AgentOrchestraSequence {
  sequenceId: string;
  stages: string[];
  activeModel: string;
  concurrencyLimit: number;
}
