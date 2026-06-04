/**
 * RUNTIME PATH TESTING ENGINE
 * Automatically inspects components, nodes, connectors, and transitions
 * to discover structural vulnerabilities, orphans, and broken transitions.
 */

import { RuntimeComponentNode } from '../runtime-graph/runtimeGraph';
import { OperationalPathIssue } from '../runtime-models/executionModels';

export class PathValidator {
  /**
   * Performs deep evaluation of the visual graph to pinpoint behavioral dead-ends.
   */
  static validatePaths(rootNode: RuntimeComponentNode): OperationalPathIssue[] {
    const issues: OperationalPathIssue[] = [];

    // Collect all nodes
    const nodeList: RuntimeComponentNode[] = [];
    const traverse = (node: RuntimeComponentNode) => {
      nodeList.push(node);
      node.children?.forEach(traverse);
    };
    traverse(rootNode);

    // Rule 1: Orphaned Runtime Nodes
    // High-level blocks like table/chart that are nested but have no parent container reference
    nodeList.forEach(node => {
      if (node.type === 'chart' && (!node.children || node.children.length === 0) && !node.workflowMapping) {
        issues.push({
          id: `path-orphan-${node.id}`,
          category: "orphan_node",
          severity: "medium",
          title: `Orphaned Visual Node: ${node.title}`,
          description: `The chart block '${node.title}' sits independently without connected workflow transitions or action listeners.`
        });
      }
    });

    // Rule 2: Dead-End Workflows
    // Form or Button with action mapping that doesn't route anywhere
    nodeList.forEach(node => {
      if (node.type === 'form') {
        const triggersAction = node.workflowMapping?.targetAction || '';
        const flowsToTransit = node.workflowMapping?.intent || '';
        if (!triggersAction || !flowsToTransit) {
          issues.push({
            id: `path-dead-${node.id}`,
            category: "dead_end_workflow",
            severity: "high",
            title: `Dead-End Form Intake: ${node.title}`,
            description: `Intake Form gathers data fields, but the target button action trigger does not transition to any subsequent success views or notifications.`
          });
        }
      }
    });

    // Rule 3: Broken Orchestration Chains
    // If we have custom action targets but missing workflow connector references
    nodeList.forEach(node => {
      if (node.workflowMapping) {
        const mapping = node.workflowMapping;
        if (mapping.targetAction && !mapping.connectorBinding) {
          issues.push({
            id: `path-broken-orch-${node.id}`,
            category: "broken_connector_binding",
            severity: "medium",
            title: `Unbound Action Binding on Node '${node.title}'`,
            description: `The button triggers event binding '${mapping.targetAction}' but lacks an active external connector to bridge state transitions.`
          });
        }
      }
    });

    // Rule 4: Invalid State Transitions
    // When double transitions lack a clear intermediary validation check
    const sidebarNode = nodeList.find(n => n.type === 'sidebar');
    if (sidebarNode && sidebarNode.children && sidebarNode.children.length > 5) {
      issues.push({
        id: "path-unsafe-density",
        category: "invalid_state_transition",
        severity: "medium",
        title: "Densely Structured Navigation Jumps",
        description: "Nav tree routes are overflowing layout state buckets. Risk of component overlap or view state concurrency collisions during fast switching."
      });
    }

    return issues;
  }
}
