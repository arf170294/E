/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BackgroundClusterWorker {
  id: string;
  name: string;
  assignedMemoryMb: number;
  status: 'idle' | 'executing' | 'stalled';
}
