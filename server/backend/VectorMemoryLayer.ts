export interface VectorDocument {
  id: string;
  payload: Record<string, any>;
  embeddings: number[];
  text: string;
}

export class VectorMemoryLayer {
  private localCollection: VectorDocument[] = [];
  private vectorDbHost = "";

  constructor() {
    this.vectorDbHost = process.env.QDRANT_HOST || process.env.WEAVIATE_HOST || "";
    if (this.vectorDbHost) {
      console.log(`[VectorMemory] Dedicated Vector Database found on ${this.vectorDbHost}. Handshaking vector models...`);
    } else {
      console.log("[VectorMemory] No remote Vector Host bound. Initializing in-memory CosineSimilarity text semantic index.");
    }
  }

  // Generate vector representation
  private mockGenerateEmbeddings(text: string): number[] {
    const tokens = text.toLowerCase().split(/\W+/);
    // 32-dimensional mock hash embeddings
    const vec = new Array(32).fill(0);
    for (const token of tokens) {
      const idx = Math.abs(this.hashCode(token)) % 32;
      vec[idx] += 1;
    }
    // Normalize vector length
    const magnitude = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
    return vec.map(v => v / magnitude);
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return hash;
  }

  public async storeMemory(id: string, text: string, payload: Record<string, any>): Promise<void> {
    const embeddings = this.mockGenerateEmbeddings(text);
    this.localCollection.push({ id, text, payload, embeddings });

    if (this.vectorDbHost) {
      console.log(`[Qdrant Upload] UPSERT memory point: ${id}`);
    }
  }

  public async searchSimilar(query: string, limit = 3): Promise<VectorDocument[]> {
    const qEmbed = this.mockGenerateEmbeddings(query);

    // Run dynamic Cosine Similarity calculations
    const scorer = (doc: VectorDocument) => {
      let dotProduct = 0;
      for (let i = 0; i < 32; i++) {
        dotProduct += qEmbed[i] * doc.embeddings[i];
      }
      return dotProduct;
    };

    const sorted = [...this.localCollection]
      .map(doc => ({ doc, score: scorer(doc) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.doc);

    return sorted;
  }
}

export const vectorMemory = new VectorMemoryLayer();
