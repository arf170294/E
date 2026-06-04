import { 
  Project, 
  AppNotification, 
  ExternalChatIntegration, 
  User, 
  ExternalChatSyncLog,
  ActivityLog
} from "../types";
import { persistenceService } from "./persistenceService";
import { authService } from "./authService";

/**
 * Service for managing secure External Chat operational integration.
 * Ensures project-aware routing, role-aware safeguards, and sensitive data protection.
 */
class ExternalChatService {
  private SYNC_LOGS_KEY = 'edya_external_chat_sync_logs';

  /**
   * Routes a notification to a linked External Chat Space if governance checks pass.
   */
  async syncNotification(project: Project, notification: AppNotification, user?: User): Promise<void> {
    const integration = project.externalChatIntegration;
    if (!integration) return;

    // 1. Governance: Project-scoped routing control
    if (integration.routingRules.restrictToProjectOnly && notification.projectId !== project.id) {
       await this.logSync(project, notification, 'filtered', 'Routing rule violation: Event belongs to a different project.');
       return;
    }

    // 2. Granularity: Check if this notification type is enabled for sync
    const typeMap: Record<string, typeof integration.enabledSyncs[number]> = {
      'workflow_submission': 'workflow_status',
      'workflow_state_change': 'workflow_status',
      'review_request': 'review_requests',
      'approval': 'approval_notifications',
      'commit_readiness': 'deployment_readiness',
      'security_warning': 'operational_alerts',
      'project_update': 'operational_alerts',
      'workflow_blocked': 'operational_alerts'
    };

    const mappedType = typeMap[notification.type];
    if (mappedType && !integration.enabledSyncs.includes(mappedType)) {
      return; // Silently skip if preference is disabled
    }

    // 3. RBAC & Visibility Safeguards
    if (integration.routingRules.rbacAware) {
      const currentUser = user || authService.getCurrentUser();
      if (!currentUser) return;

      // Ensure internal governance events remain protected
      if (notification.priority === 'critical' && currentUser.role === 'public_user') {
        await this.logSync(project, notification, 'filtered', 'RBAC violation: Public user cannot sync critical governance alerts.');
        return;
      }
    }

    // 4. Sensitive Data Filtering: Prevent leakage
    const sanitizedMessage = this.sanitizeNotificationContent(notification.message);
    const sanitizedTitle = this.sanitizeNotificationContent(notification.title);

    // 5. Mobile-Friendly Formatting & Deep-Link Preparation
    const formattedMessage = this.formatForExternalChat(sanitizedTitle, sanitizedMessage, project.id, notification.link);

    // 6. Execution (Simulation of API call to External Chat Webhook/API)
    try {
      console.log(`[ExternalChat] Syncing to Space: ${integration.spaceName} (${integration.spaceId})`);
      console.log(`[ExternalChat] Payload:`, formattedMessage);
      
      // Real API call would go here
      await this.logSync(project, notification, 'success');
    } catch (error) {
      await this.logSync(project, notification, 'failed', error instanceof Error ? error.message : 'Unknown network error');
    }
  }

  /**
   * Filters out AI internals, raw prompts, and sensitive context.
   */
  private sanitizeNotificationContent(content: string): string {
    let sanitized = content;
    // Remove potential sensitive patterns (Internal IDs, JSON objects, Internal paths)
    sanitized = sanitized.replace(/\{"id":.*?\}/g, '[Object]');
    sanitized = sanitized.replace(/prompt:.*?\n/gi, 'Prompt: [Redacted for Security]\n');
    sanitized = sanitized.replace(/orchestrationDetails:.*?\n/gi, '');
    sanitized = sanitized.replace(/runtimeProvider:.*?\n/gi, '');
    sanitized = sanitized.replace(/aiConstructInternals:.*?\n/gi, '');
    
    // Limits length for mobile readability
    if (sanitized.length > 280) {
      sanitized = sanitized.substring(0, 277) + "...";
    }
    
    return sanitized;
  }

  /**
   * Formats the message for optimal rendering in External Chat Mobile/Desktop.
   */
  private formatForExternalChat(title: string, message: string, projectId: string, link?: string) {
    const edyaUrl = process.env.APP_URL || window.location.origin;
    const deepLink = link ? `${edyaUrl}${link}` : `${edyaUrl}/#projects/${projectId}`;

    return {
      cardsV2: [
        {
          cardId: `edya-notif-${Date.now()}`,
          card: {
            header: {
              title: `EDYA: ${title}`,
              subtitle: `Project: ${projectId}`,
              imageUrl: "https://cdn.jsdelivr.net/npm/lucide-static/icons/bot.svg",
              imageType: "CIRCLE"
            },
            sections: [
              {
                widgets: [
                  {
                    textParagraph: {
                      text: message
                    }
                  },
                  {
                    buttonList: {
                      buttons: [
                        {
                          text: "Open in EDYA",
                          onClick: {
                            openLink: {
                              url: deepLink
                            }
                          }
                        }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        }
      ]
    };
  }

  /**
   * Records sync attempts for administrative observability.
   */
  private async logSync(project: Project, notification: AppNotification, status: 'success' | 'failed' | 'filtered', reason?: string): Promise<void> {
    const log: ExternalChatSyncLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: Date.now(),
      projectId: project.id,
      projectName: project.name,
      spaceId: project.externalChatIntegration?.spaceId || 'none',
      type: notification.type,
      status,
      reason,
      details: `Title: ${notification.title}`
    };

    const logs = await this.getSyncLogs();
    logs.unshift(log);
    // Keep only last 100 logs for performance
    await persistenceService.saveUIState(this.SYNC_LOGS_KEY, logs.slice(0, 100));
  }

  async getSyncLogs(): Promise<ExternalChatSyncLog[]> {
    return await persistenceService.getUIState<ExternalChatSyncLog[]>(this.SYNC_LOGS_KEY) || [];
  }

  /**
   * Integration Observability: Summarizes linked state.
   */
  async getIntegrationStats() {
    const logs = await this.getSyncLogs();
    const projects = await persistenceService.listEntities<Project>('projects');
    const linkedProjects = projects.filter(p => !!p.externalChatIntegration);

    return {
      totalLinkedProjects: linkedProjects.length,
      recentSyncsCount: logs.filter(l => l.timestamp > Date.now() - 3600000).length,
      errorCount: logs.filter(l => l.status === 'failed').length,
      filteredCount: logs.filter(l => l.status === 'filtered').length
    };
  }
}

export const externalChatService = new ExternalChatService();
