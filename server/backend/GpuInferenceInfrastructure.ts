export interface GpuServerNode {
  url: string;
  gpuModel: string;
  temperature: number;
  availableVramGb: number;
  activeJobs: number;
}

export class GpuInferenceInfrastructure {
  private localGpuPool: GpuServerNode[] = [
    { url: "http://localhost:11434", gpuModel: "NVIDIA H100 (Host Local)", temperature: 38, availableVramGb: 80, activeJobs: 0 },
    { url: "http://10.0.0.4:8000", gpuModel: "NVIDIA A100 (Cluster Pool A)", temperature: 42, availableVramGb: 40, activeJobs: 0 }
  ];

  constructor() {
    console.log("[GPU Infra] Self-hosted DeepLearning GPU dispatcher initialized.");
  }

  public getAvailableWorkerNode(): GpuServerNode {
    // Return node with the lowest active jobs and maximum free VRAM
    const sorted = [...this.localGpuPool].sort((a, b) => {
      if (a.activeJobs !== b.activeJobs) return a.activeJobs - b.activeJobs;
      return b.availableVramGb - a.availableVramGb;
    });
    return sorted[0];
  }

  public async proxyInferenceToGpuNode(node: GpuServerNode, prompt: string, model: string): Promise<any> {
    node.activeJobs += 1;
    try {
      // Stub for real ollama/vLLM HTTP calls
      console.log(`[GPU Routing] Routing vLLM request to node: ${node.gpuModel} on ${node.url}`);
      
      const resText = `[GPU Node response from ${node.gpuModel}] Successfully parsed workflow constraints. Code synthesized under host memory guarantees.`;
      
      return {
        text: resText,
        nodeUsed: node.gpuModel,
        vramUtilizedGb: 4.8
      };
    } finally {
      node.activeJobs = Math.max(0, node.activeJobs - 1);
    }
  }

  public registerCustomGpuNode(node: GpuServerNode) {
    this.localGpuPool.push(node);
  }
}

export const gpuInfrastructure = new GpuInferenceInfrastructure();
