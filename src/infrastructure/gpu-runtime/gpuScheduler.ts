/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GPUDeviceMetrics {
  gpuIndex: number;
  gpuName: string;
  VRAMTotalMiB: number;
  VRAMUsedMiB: number;
  temperatureCelsius: number;
  powerUsageWatts: number;
  utilizationPercent: number;
}

export class GPUScheduler {
  private static instance: GPUScheduler;
  private primaryMetrics: GPUDeviceMetrics[] = [];

  private constructor() {
    this.refreshGPUMetrics();
  }

  static getInstance(): GPUScheduler {
    if (!this.instance) {
      this.instance = new GPUScheduler();
    }
    return this.instance;
  }

  refreshGPUMetrics() {
    // Simulated live metrics check (Part 7, GPU capability detection)
    this.primaryMetrics = [
      {
        gpuIndex: 0,
        gpuName: 'NVIDIA GeForce RTX 4090 [Host Node]',
        VRAMTotalMiB: 24576,
        VRAMUsedMiB: Math.round(12000 + Math.random() * 4000),
        temperatureCelsius: 58 + Math.round(Math.random() * 6),
        powerUsageWatts: 240 + Math.round(Math.random() * 80),
        utilizationPercent: Math.round(35 + Math.random() * 45)
      },
      {
        gpuIndex: 1,
        gpuName: 'NVIDIA L4 [Aux Sandbox Node]',
        VRAMTotalMiB: 24576,
        VRAMUsedMiB: 4096, // Fixed overhead
        temperatureCelsius: 45,
        powerUsageWatts: 72,
        utilizationPercent: 0 // Inactive
      }
    ];
  }

  getGPUMetrics(): GPUDeviceMetrics[] {
    this.refreshGPUMetrics();
    return this.primaryMetrics;
  }

  /**
   * Evaluates if a self-hosted model can load to host GPU nodes.
   */
  assessLoadFeasibility(requiredVramGb: number): { feasible: boolean; targetGpuIndex: number; reason: string } {
    const requiredMiB = requiredVramGb * 1024;
    const gpus = this.getGPUMetrics();

    for (const gpu of gpus) {
      const freeMiB = gpu.VRAMTotalMiB - gpu.VRAMUsedMiB;
      if (freeMiB > requiredMiB + 1024) { // keep 1GB safety margin
        return {
          feasible: true,
          targetGpuIndex: gpu.gpuIndex,
          reason: `GPU [${gpu.gpuIndex}] has ${Math.round(freeMiB / 1024)}GB available VRAM. Feasibility score: 98%`
        };
      }
    }

    return {
      feasible: false,
      targetGpuIndex: -1,
      reason: `Insufficient VRAM overhead across active workers. Requested ${requiredVramGb}GB, maximum contiguous VRAM is ${Math.round((gpus[0].VRAMTotalMiB - gpus[0].VRAMUsedMiB) / 1024)}GB.`
    };
  }
}
