/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VectorStoreProfile {
  id: string;
  name: string;
  type: 'chroma' | 'qdrant' | 'pinecone' | 'milvus' | 'local-lsm';
  deployment: 'local' | 'cloud' | 'enterprise-isolated';
  status: 'active' | 'degraded' | 'unconfigured';
  embeddingModel: string;
  activeDocuments: number;
  avgInferenceQueryMs: number;
}

export class VectorMemoryManager {
  private static instance: VectorMemoryManager;
  private stores: VectorStoreProfile[] = [];

  private constructor() {
    this.initializeDefaultStores();
  }

  static getInstance(): VectorMemoryManager {
    if (!this.instance) {
      this.instance = new VectorMemoryManager();
    }
    return this.instance;
  }

  private initializeDefaultStores() {
    this.stores.push({
      id: 'store-local-lsm',
      name: 'EDYA InMemory Local LSM (Fast semantic cache)',
      type: 'local-lsm',
      deployment: 'local',
      status: 'active',
      embeddingModel: 'Qwen-2.5-Coder-7B Embeddings',
      activeDocuments: 1420,
      avgInferenceQueryMs: 8
    });

    this.stores.push({
      id: 'store-qdrant-cluster',
      name: 'Qdrant Enterprise Cloud Cluster',
      type: 'qdrant',
      deployment: 'cloud',
      status: 'active',
      embeddingModel: 'text-embedding-3-small (OpenAI)',
      activeDocuments: 4895000,
      avgInferenceQueryMs: 38
    });

    this.stores.push({
      id: 'store-chroma-docker',
      name: 'Chroma DB (Self-Hosted Docker Node)',
      type: 'chroma',
      deployment: 'enterprise-isolated',
      status: 'unconfigured',
      embeddingModel: 'nomic-embed-text-v1.5',
      activeDocuments: 0,
      avgInferenceQueryMs: 0
    });
  }

  getStores(): VectorStoreProfile[] {
    return this.stores;
  }

  toggleStoreStatus(id: string) {
    const s = this.stores.find(st => st.id === id);
    if (s) {
      if (s.status === 'active') s.status = 'unconfigured';
      else s.status = 'active';
    }
  }
}
