import { RuntimeKnowledgeGraph, KnowledgeNode, KnowledgeEdge } from '../knowledge-graph/knowledgeGraph';

/**
 * RELATIONSHIP ENGINE
 * Analyzes linkages in the runtime knowledge graph to perform cascading issue analysis
 * and impact radius calculations across the platform.
 */

export interface SystemCorrelation {
  id: string;
  sourceNode: KnowledgeNode;
  connectedNode: KnowledgeNode;
  edge: KnowledgeEdge;
  impactRadius: 'isolated' | 'moderate' | 'critical';
  impactDescription: string;
}

export class RelationshipEngine {
  static getIntersectsForNode(nodeId: string): { outgoing: { node: KnowledgeNode, edge: KnowledgeEdge }[], incoming: { node: KnowledgeNode, edge: KnowledgeEdge }[] } {
    const graph = RuntimeKnowledgeGraph.getInstance();
    const nodes = graph.getNodes();
    const edges = graph.getEdges();

    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const outgoing: { node: KnowledgeNode, edge: KnowledgeEdge }[] = [];
    const incoming: { node: KnowledgeNode, edge: KnowledgeEdge }[] = [];

    edges.forEach(edge => {
      if (edge.sourceId === nodeId) {
        const targetNode = nodeMap.get(edge.targetId);
        if (targetNode) {
          outgoing.push({ node: targetNode, edge });
        }
      } else if (edge.targetId === nodeId) {
        const sourceNode = nodeMap.get(edge.sourceId);
        if (sourceNode) {
          incoming.push({ node: sourceNode, edge });
        }
      }
    });

    return { outgoing, incoming };
  }

  static findCascadingFailures(): SystemCorrelation[] {
    const graph = RuntimeKnowledgeGraph.getInstance();
    const nodes = graph.getNodes();
    const degradedNodes = nodes.filter(n => n.status === 'degraded' || n.status === 'critical');
    const correlations: SystemCorrelation[] = [];

    degradedNodes.forEach(srcNode => {
      const { incoming, outgoing } = this.getIntersectsForNode(srcNode.id);
      
      // Map impacted nodes
      outgoing.forEach(({ node, edge }) => {
        correlations.push({
          id: `corr-${Math.round(Math.random() * 999999)}`,
          sourceNode: srcNode,
          connectedNode: node,
          edge,
          impactRadius: edge.severity === 'high' ? 'critical' : 'moderate',
          impactDescription: `Cascade hazard identified: '${srcNode.title}' status ('${srcNode.status}') ripples downstream via '${edge.relationType}' to target '${node.title}'.`
        });
      });
    });

    return correlations;
  }

  static getGovernancePolicyViolations(): string[] {
    const graph = RuntimeKnowledgeGraph.getInstance();
    const nodes = graph.getNodes();
    const deploymentNodes = nodes.filter(n => n.type === 'deployment');
    const alerts: string[] = [];

    deploymentNodes.forEach(dep => {
      const { outgoing } = this.getIntersectsForNode(dep.id);
      const isAuditedByGate = outgoing.some(({ node }) => node.type === 'governance_policy');
      if (!isAuditedByGate) {
        alerts.push(`Deployment '${dep.title}' is not mapped to any active Governance Policy gate. Autopilot deployment restricted.`);
      }
    });

    return alerts;
  }
}
