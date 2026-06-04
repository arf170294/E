
import { UserRole } from "../types";

export interface KnowledgeEntry {
  id: string;
  category: 'onboarding' | 'features' | 'workflow' | 'projects' | 'build' | 'feedback' | 'integrations' | 'settings';
  questionKeywords: string[];
  title: string;
  content: string;
  rbacVisibility?: UserRole[];
}

export const PLATFORM_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'feedback-how-to',
    category: 'feedback',
    questionKeywords: ['feedback', 'suggest', 'report'],
    title: 'Sending Feedback',
    content: 'You can send feedback by using the "Help & Support" menu in the user profile dropdown (bottom left). We value your input on orchestration quality and platform performance.'
  },
  {
    id: 'checkpoints-workflow',
    category: 'build',
    questionKeywords: ['checkpoint', 'restore', 'save state'],
    title: 'Build Checkpoints',
    content: 'Checkpoints are automatically created during significant architectural builds. You can restore previous versions of your application through the "History" tab in the Build interface.'
  },
  {
    id: 'invite-users',
    category: 'projects',
    questionKeywords: ['invite', 'add member', 'share project'],
    title: 'Inviting Team Members',
    content: 'Admins and Super Admins can invite users through the "Users" view. In Project Settings, you can also assign specific teams to a project to manage visibility and submission rights.',
    rbacVisibility: ['admin', 'super_admin']
  },
  {
    id: 'connectors-external-chat',
    category: 'integrations',
    questionKeywords: ['external chat', 'slack', 'messenger'],
    title: 'Connecting External Channels',
    content: 'Go to Settings > Connectors to link EDYA with External Workspace or Slack. This allows EDYA to push operational logs and build notifications to your external communication channels.'
  },
  {
    id: 'build-restores',
    category: 'build',
    questionKeywords: ['restore build', 'recovery', 'rollback'],
    title: 'Recovery and Restores',
    content: 'If a build fails or produces unwanted results, use the "Recovery" service under System Settings or rollback via the Build History tab. Super Admins have access to the global Activity Log for deep state recovery.'
  },
  {
    id: 'role-permissions',
    category: 'settings',
    questionKeywords: ['roles', 'permissions', 'access'],
    title: 'Role-Based Access Control (RBAC)',
    content: 'EDYA uses a strict RBAC system. Super Admins have full platform control. Admins manage workspace settings. Developers focus on architectural builds. Reviewers and Public Users have restricted visibility based on project assignments.'
  },
  {
    id: 'onboarding-start',
    category: 'onboarding',
    questionKeywords: ['onboarding', 'tutorial', 'start'],
    title: 'Onboarding Guidance',
    content: 'Start by creating a Project in the Projects view. Once a project is initialised, you can use the Edya Chat to start describing your application architecture. Follow the system hints for contextual guidance.'
  }
];

export function retrieveKnowledge(query: string, userRole: UserRole): KnowledgeEntry[] {
  const q = query.toLowerCase();
  return PLATFORM_KNOWLEDGE.filter(entry => {
    // Check RBAC
    if (entry.rbacVisibility && !entry.rbacVisibility.includes(userRole)) {
      return false;
    }
    // Check keywords
    return entry.questionKeywords.some(kw => q.includes(kw)) || q.includes(entry.category);
  });
}
