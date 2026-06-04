/**
 * STREAMING OPTIMISATION & REALTIME RENDER DISPATCHER
 * Regulates stream chunk delivery speeds, schedules low-latency updates, and 
 * ensures non-blocking UI rendering during intense code generation steps.
 */

export interface PacedChunk {
  text: string;
  delayMs: number;
  triggerRefresh: boolean;
}

export class StreamingOptimiser {
  private static instance: StreamingOptimiser;

  static getInstance(): StreamingOptimiser {
    if (!StreamingOptimiser.instance) {
      StreamingOptimiser.instance = new StreamingOptimiser();
    }
    return StreamingOptimiser.instance;
  }

  /**
   * Calculates optimal speed pacing based on the incoming stream chunk lengths
   * to provide beautiful visual tracking and avoid layout blinking.
   */
  calculatePacing(chunk: string, index: number): PacedChunk {
    const wordCount = chunk.split(/\s+/).length;
    
    // Default low latency values
    let delayMs = 15;
    let triggerRefresh = false;

    if (chunk.includes('```') || chunk.includes('\n')) {
      // Prioritise structural code delimiters - delay slightly for high-impact visual entrance
      delayMs = 35;
      triggerRefresh = true;
    } else if (wordCount > 15) {
      // Large text chunks get speeded up to maintain fluid throughput
      delayMs = 5;
    }

    // Every 10th block, force a rendering container resize-refresh
    if (index % 10 === 0) {
      triggerRefresh = true;
    }

    return {
      text: chunk,
      delayMs,
      triggerRefresh,
    };
  }
}
