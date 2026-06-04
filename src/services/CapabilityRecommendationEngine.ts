/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Connector, Skill } from '../types/projects';
import { UserConnectedAppsRuntimeRegistry } from '../agents/diagnostics/UserConnectedAppsRuntimeRegistry';
import { RuntimePublishedAgentRegistry } from '../agents/diagnostics/RuntimePublishedAgentRegistry';

export interface RecommendationResult {
  recommendedApps: Connector[];
  recommendedAgents: Skill[];
  workflowSuggestions: string[];
  orchestrationHints: string[];
}

export class CapabilityRecommendationEngine {
  private static instance: CapabilityRecommendationEngine;

  private constructor() {}

  static getInstance(): CapabilityRecommendationEngine {
    if (!CapabilityRecommendationEngine.instance) {
      CapabilityRecommendationEngine.instance = new CapabilityRecommendationEngine();
    }
    return CapabilityRecommendationEngine.instance;
  }

  /**
   * Generates capability recommendations based on prompt contents
   */
  public getRecommendations(prompt: string, userRole: string = 'public_user'): RecommendationResult {
    const cleanPrompt = prompt.toLowerCase();
    const allApps = UserConnectedAppsRuntimeRegistry.getInstance().getAllAvailableApps(userRole);
    const allAgents = RuntimePublishedAgentRegistry.getInstance().getPublishedAgents();

    const recommendedAppsSet = new Set<Connector>();
    const recommendedAgentsSet = new Set<Skill>();
    const workflowSuggestions: string[] = [];
    const orchestrationHints: string[] = [];

    if (!prompt || prompt.trim().length <= 3) {
      return {
        recommendedApps: [],
        recommendedAgents: [],
        workflowSuggestions: [],
        orchestrationHints: []
      };
    }

    // 1. Spreadsheet Mapping
    if (
      cleanPrompt.includes('sheet') ||
      cleanPrompt.includes('excel') ||
      cleanPrompt.includes('reconcile') ||
      cleanPrompt.includes('financial') ||
      cleanPrompt.includes('table') ||
      cleanPrompt.includes('rows') ||
      cleanPrompt.includes('columns') ||
      cleanPrompt.includes('csv') ||
      cleanPrompt.includes('xlsx') ||
      cleanPrompt.includes('calculate') ||
      cleanPrompt.includes('metric')
    ) {
      const sheetAgent = allAgents.find(a => a.id === 'p_sheet');
      if (sheetAgent) recommendedAgentsSet.add(sheetAgent);

      const dApp = allApps.find(a => a.id === 'c1'); // External Drive
      const mApp = allApps.find(a => a.id === 'm365'); // Microsoft 365
      if (dApp) recommendedAppsSet.add(dApp);
      if (mApp) recommendedAppsSet.add(mApp);

      workflowSuggestions.push('Process large tabular data files & compute metrics');
      workflowSuggestions.push('Automate spreadsheet reconciliation cells');
    }

    // 2. Presentations & Pitching
    if (
      cleanPrompt.includes('presentation') ||
      cleanPrompt.includes('slide') ||
      cleanPrompt.includes('deck') ||
      cleanPrompt.includes('pitch') ||
      cleanPrompt.includes('investor') ||
      cleanPrompt.includes('slides') ||
      cleanPrompt.includes('powerpoint') ||
      cleanPrompt.includes('keynote') ||
      cleanPrompt.includes('briefing') ||
      cleanPrompt.includes('pdf')
    ) {
      const presAgent = allAgents.find(a => a.id === 'p_pdf');
      const designAgent = allAgents.find(a => a.id === 'p_doc');
      if (presAgent) recommendedAgentsSet.add(presAgent);
      if (designAgent) recommendedAgentsSet.add(designAgent);

      const driveApp = allApps.find(a => a.id === 'c1');
      const notionApp = allApps.find(a => a.id === 'notion');
      if (driveApp) recommendedAppsSet.add(driveApp);
      if (notionApp) recommendedAppsSet.add(notionApp);

      workflowSuggestions.push('Generate premium investor presentation briefing deck');
      workflowSuggestions.push('Format presentation layout with generous negative space');
    }

    // 3. UI, Design, Creative & Tailwind
    if (
      cleanPrompt.includes('ui') ||
      cleanPrompt.includes('mockup') ||
      cleanPrompt.includes('wireframe') ||
      cleanPrompt.includes('style') ||
      cleanPrompt.includes('design') ||
      cleanPrompt.includes('tailwind') ||
      cleanPrompt.includes('colour') ||
      cleanPrompt.includes('layout') ||
      cleanPrompt.includes('css') ||
      cleanPrompt.includes('visual') ||
      cleanPrompt.includes('preview') ||
      cleanPrompt.includes('card') ||
      cleanPrompt.includes('avatar')
    ) {
      const designAgent = allAgents.find(a => a.id === 'p_doc');
      const brandingAgent = allAgents.find(a => a.id === 'p_web');
      const dashboardAgent = allAgents.find(a => a.id === 'p_img');
      if (designAgent) recommendedAgentsSet.add(designAgent);
      if (brandingAgent) recommendedAgentsSet.add(brandingAgent);
      if (dashboardAgent) recommendedAgentsSet.add(dashboardAgent);

      const figmaApp = allApps.find(a => a.id === 'figma');
      if (figmaApp) recommendedAppsSet.add(figmaApp);

      workflowSuggestions.push('Evaluate component alignment and padding rules');
      workflowSuggestions.push('Review custom layouts against Swiss/Modern style-kits');
    }

    // 4. Branding, Themes & Style
    if (
      cleanPrompt.includes('brand') ||
      cleanPrompt.includes('logo') ||
      cleanPrompt.includes('identity') ||
      cleanPrompt.includes('theme') ||
      cleanPrompt.includes('typography') ||
      cleanPrompt.includes('palette')
    ) {
      const brandingAgent = allAgents.find(a => a.id === 'p_web');
      const designAgent = allAgents.find(a => a.id === 'p_doc');
      if (brandingAgent) recommendedAgentsSet.add(brandingAgent);
      if (designAgent) recommendedAgentsSet.add(designAgent);

      const figmaApp = allApps.find(a => a.id === 'figma');
      if (figmaApp) recommendedAppsSet.add(figmaApp);

      workflowSuggestions.push('Enforce standard typography scales and CSS colours');
    }

    // 5. Cleanup, Pruning & Code Drift
    if (
      cleanPrompt.includes('clean') ||
      cleanPrompt.includes('prune') ||
      cleanPrompt.includes('garbage') ||
      cleanPrompt.includes('dust') ||
      cleanPrompt.includes('trim') ||
      cleanPrompt.includes('redundant') ||
      cleanPrompt.includes('remove') ||
      cleanPrompt.includes('purge')
    ) {
      const cleanAgent = allAgents.find(a => a.id === 'p_ocr');
      if (cleanAgent) recommendedAgentsSet.add(cleanAgent);

      const gitApp = allApps.find(a => a.id === 'c2');
      if (gitApp) recommendedAppsSet.add(gitApp);

      workflowSuggestions.push('Isolate dead code routes and unused imports');
      workflowSuggestions.push('Audit workspace environment configuration directories');
    }

    // 6. Programming, Bugs, Diagnostics & Repositories
    if (
      cleanPrompt.includes('bug') ||
      cleanPrompt.includes('compiler') ||
      cleanPrompt.includes('diagnost') ||
      cleanPrompt.includes('error') ||
      cleanPrompt.includes('test') ||
      cleanPrompt.includes('exception') ||
      cleanPrompt.includes('fault') ||
      cleanPrompt.includes('code') ||
      cleanPrompt.includes('terminal') ||
      cleanPrompt.includes('deploy') ||
      cleanPrompt.includes('microgrid') ||
      cleanPrompt.includes('server')
    ) {
      const bugAgent = allAgents.find(a => a.id === 'p2');
      if (bugAgent) recommendedAgentsSet.add(bugAgent);

      const gitHubApp = allApps.find(a => a.id === 'c2');
      if (gitHubApp) recommendedAppsSet.add(gitHubApp);

      workflowSuggestions.push('Scan diagnostic traces for syntax exceptions');
      workflowSuggestions.push('Spin up test sandbox to isolate compiler errors');
    }

    // 7. Web Research & Knowledge Consolidation
    if (
      cleanPrompt.includes('research') ||
      cleanPrompt.includes('search') ||
      cleanPrompt.includes('web') ||
      cleanPrompt.includes('find') ||
      cleanPrompt.includes('insight') ||
      cleanPrompt.includes('study') ||
      cleanPrompt.includes('investigate') ||
      cleanPrompt.includes('compile') ||
      cleanPrompt.includes('topic')
    ) {
      const researchAgent = allAgents.find(a => a.id === 'p1');
      if (researchAgent) recommendedAgentsSet.add(researchAgent);

      const notionApp = allApps.find(a => a.id === 'notion');
      const slackApp = allApps.find(a => a.id === 'c3');
      if (notionApp) recommendedAppsSet.add(notionApp);
      if (slackApp) recommendedAppsSet.add(slackApp);

      workflowSuggestions.push('Execute comprehensive live web query crawling');
      workflowSuggestions.push('Format semantic data summary report in markdown');
    }

    // 8. Agile & Issue Tracking
    if (
      cleanPrompt.includes('ticket') ||
      cleanPrompt.includes('issue') ||
      cleanPrompt.includes('sprint') ||
      cleanPrompt.includes('jira') ||
      cleanPrompt.includes('linear') ||
      cleanPrompt.includes('task') ||
      cleanPrompt.includes('schedule')
    ) {
      const jiraApp = allApps.find(a => a.id === 'jira');
      const linearApp = allApps.find(a => a.id === 'linear');
      if (jiraApp) recommendedAppsSet.add(jiraApp);
      if (linearApp) recommendedAppsSet.add(linearApp);

      const calendarApp = allApps.find(a => a.id === 'gcal');
      if (calendarApp) recommendedAppsSet.add(calendarApp);
    }

    // Fallbacks if nothing mathced but prompt is typed
    if (recommendedAppsSet.size === 0 && recommendedAgentsSet.size === 0 && cleanPrompt.length > 5) {
      // Default general purpose recommendations
      const researchAgent = allAgents.find(a => a.id === 'p1');
      const designAgent = allAgents.find(a => a.id === 'p_doc');
      if (researchAgent) recommendedAgentsSet.add(researchAgent);
      if (designAgent) recommendedAgentsSet.add(designAgent);

      const notionApp = allApps.find(a => a.id === 'notion');
      if (notionApp) recommendedAppsSet.add(notionApp);
    }

    // Warnings & guidelines orchestration hints
    if (recommendedAgentsSet.size > 2) {
      orchestrationHints.push('⚠️ Attaching more than 2 high-level agents raises execution coordinate complexity.');
    }
    if (recommendedAppsSet.size > 2) {
      orchestrationHints.push('💡 Consider limiting connected workspace dependencies to protect API call rate limits.');
    }

    return {
      recommendedApps: Array.from(recommendedAppsSet).slice(0, 3),
      recommendedAgents: Array.from(recommendedAgentsSet).slice(0, 3),
      workflowSuggestions: workflowSuggestions.slice(0, 3),
      orchestrationHints: orchestrationHints.slice(0, 2)
    };
  }
}
