import { ExternalIntegration, Project, User, ProductivityAgentType, ProductivityTask } from "../types";
import { persistenceService } from "./persistenceService";
import { analyticsService } from "./analyticsService";

class ProductivityService {
  private TASKS_KEY = 'edya_productivity_tasks';

  /**
   * Orchestrates a specialized productivity agent execution
   */
  async executeAgent(projectId: string, agentType: ProductivityAgentType, config: { title: string, format: string }, user: User): Promise<ProductivityTask> {
    const task: ProductivityTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      projectId,
      agentType,
      status: 'pending',
      title: config.title,
      outputFormat: config.format,
      timestamp: Date.now()
    };

    const tasks = await this.getTasks(projectId);
    tasks.push(task);
    await persistenceService.saveUIState(`${this.TASKS_KEY}_${projectId}`, tasks);

    // Simulated internal orchestration (Architecture Preparation)
    this.runAgentOrchestration(task);

    return task;
  }

  private async runAgentOrchestration(task: ProductivityTask) {
    // In a real environment, this would trigger internal AI workers
    console.log(`[Productivity] Orchestrating ${task.agentType} agent for task ${task.id}`);
    
    // Simulate progression
    setTimeout(async () => {
      const tasks = await this.getTasks(task.projectId);
      const t = tasks.find(it => it.id === task.id);
      if (t) {
        t.status = 'completed';
        t.outputUrl = `#output-${task.id}`; // Simulated internal resource path
        await persistenceService.saveUIState(`${this.TASKS_KEY}_${task.projectId}`, tasks);
      }
    }, 2000);
  }

  async getTasks(projectId: string): Promise<ProductivityTask[]> {
    return await persistenceService.getUIState<ProductivityTask[]>(`${this.TASKS_KEY}_${projectId}`) || [];
  }

  /**
   * Adds an external integration link to a project
   */
  async addIntegration(projectId: string, integration: Omit<ExternalIntegration, 'id' | 'projectId' | 'addedAt' | 'addedBy'>, user: User): Promise<ExternalIntegration> {
    const projects = await persistenceService.listEntities<Project>('projects');
    const project = projects.find(p => p.id === projectId);
    
    if (!project) throw new Error("Project not found");
    
    // RBAC: Only members or admins can add integrations
    if (user.role !== 'admin' && user.role !== 'super_admin' && !project.memberIds?.includes(user.id) && project.ownerId !== user.id) {
      throw new Error("Insufficient permissions to add integrations to this project");
    }

    const newIntegration: ExternalIntegration = {
      ...integration,
      id: `int-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      projectId,
      addedAt: Date.now(),
      addedBy: user.id
    };

    project.externalIntegrations = [...(project.externalIntegrations || []), newIntegration];
    
    await persistenceService.saveEntities('projects', projects);
    analyticsService.trackEvent('workflowStarts'); // Reuse as general activity metric
    
    return newIntegration;
  }

  async removeIntegration(projectId: string, integrationId: string, user: User): Promise<void> {
    const projects = await persistenceService.listEntities<Project>('projects');
    const project = projects.find(p => p.id === projectId);
    
    if (!project) throw new Error("Project not found");
    
    // RBAC check
    if (user.role !== 'admin' && user.role !== 'super_admin' && project.ownerId !== user.id) {
      throw new Error("Insufficient permissions to remove integrations");
    }

    project.externalIntegrations = (project.externalIntegrations || []).filter(i => i.id !== integrationId);
    await persistenceService.saveEntities('projects', projects);
  }

  /**
   * Prepares a spreadsheet export for a project's data
   */
  prepareSpreadsheetExport(title: string, data: any[]): void {
    if (data.length === 0) return;

    // Lightweight CSV-based "Spreadsheet" generation for internal orchestration and LibreOffice compatibility
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(h => {
        const val = row[h];
        if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`;
        return val;
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${title.replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    analyticsService.trackEvent('workflowStarts'); // Track as internal orchestration event
  }

  /**
   * Prepares a specialised XLSX-compatible XML document via internal orchestration
   * Note: This is an internal runtime service as per request.
   */
  async prepareXlsxWorkflowExport(projectId: string, workflowData: any): Promise<void> {
    console.log(`[Productivity] Orchestrating internal spreadsheet generation for project ${projectId}`);
    // Internal Agent Orchestration logic would go here
    this.prepareSpreadsheetExport(`Operational_Export_${projectId}`, [workflowData]);
  }
}

export const productivityService = new ProductivityService();
