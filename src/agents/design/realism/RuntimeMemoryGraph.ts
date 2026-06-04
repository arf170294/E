export interface MemoryNode {
  id: string;
  category: 'convention' | 'preferred-architecture' | 'component-system' | 'design-language' | 'regeneration-history';
  title: string;
  payload: Record<string, any>;
  timestamp: number;
}

export interface MemoryAuditLog {
  action: 'insert' | 'update' | 'reset' | 'audit_inspect';
  timestamp: number;
  nodeId?: string;
  details: string;
}

export class RuntimeMemoryGraph {
  private static instance: RuntimeMemoryGraph | null = null;
  private nodes: Map<string, MemoryNode> = new Map();
  private auditLogs: MemoryAuditLog[] = [];

  private constructor() {
    this.resetToDefaults();
  }

  public static getInstance(): RuntimeMemoryGraph {
    if (!RuntimeMemoryGraph.instance) {
      RuntimeMemoryGraph.instance = new RuntimeMemoryGraph();
    }
    return RuntimeMemoryGraph.instance;
  }

  public resetToDefaults() {
    this.nodes.clear();
    this.auditLogs = [];

    // Seed beautiful default architectural preferences
    this.insertNode('convention', "Single-View Single-Screen Limit for Clean Modules", {
      directive: "Extract components into independent structural files rather than accumulating inline lines inside App.tsx."
    });
    this.insertNode('preferred-architecture', "Micro-Modular Design Archetype", {
      framework: "Vite + React 18 + Pure Tailwind Utility Classes for theme configuration"
    });
    this.insertNode('design-language', "Cosmic Slate Ambient High-Contrast Dark Canvas", {
      themeVariables: ["--color-bg-primary", "--color-bg-secondary", "--color-text-primary", "--color-text-secondary"]
    });

    this.logAudit('reset', "Design Memory Graph hard reset completed. Isolation boundary verified ok.");
  }

  public insertNode(
    category: MemoryNode['category'],
    title: string,
    payload: Record<string, any>
  ): string {
    const id = `mem-${category.slice(0,3)}-${Math.floor(Math.random() * 99000 + 1000)}`;
    const newNode: MemoryNode = {
      id,
      category,
      title,
      payload,
      timestamp: Date.now()
    };
    this.nodes.set(id, newNode);
    this.logAudit('insert', `Injected design coordinate: [${category.toUpperCase()}] ${title}`, id);
    return id;
  }

  public getNodesByCategory(category: MemoryNode['category']): MemoryNode[] {
    return Array.from(this.nodes.values()).filter(n => n.category === category);
  }

  public getAllNodes(): MemoryNode[] {
    return Array.from(this.nodes.values());
  }

  public deleteNode(id: string) {
    if (this.nodes.has(id)) {
      this.nodes.delete(id);
      this.logAudit('reset', `Pruned node ID: ${id}`, id);
    }
  }

  public getAuditTrail(): MemoryAuditLog[] {
    return this.auditLogs;
  }

  private logAudit(action: MemoryAuditLog['action'], details: string, nodeId?: string) {
    this.auditLogs.unshift({
      action,
      timestamp: Date.now(),
      nodeId,
      details
    });
  }
}
