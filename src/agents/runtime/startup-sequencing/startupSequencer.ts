/**
 * AGENT STARTUP SEQUENCER
 * Enforces stage-based boot ordering and validates dependency constraints
 * before advancing to subsequent agent runtimes.
 */

import { AgentLifecycleManager } from '../lifecycle-manager/lifecycleManager';
import { ExtensibleAgentRegistry } from '../../diagnostics/agentRegistry';

export interface StartupStageInfo {
  stageIndex: number;
  stageName: string;
  agentIds: string[];
  bootCompleted: boolean;
  errorsDetected: string[];
}

export class AgentStartupSequencer {
  private static instance: AgentStartupSequencer;
  private currentStageIndex = 0;
  private stages: StartupStageInfo[] = [
    {
      stageIndex: 0,
      stageName: 'Foundation Layer',
      agentIds: ['planner-agent', 'database-agent'],
      bootCompleted: false,
      errorsDetected: []
    },
    {
      stageIndex: 1,
      stageName: 'Intelligence & Routing Layer',
      agentIds: ['workflow-agent', 'validation-agent', 'governance-agent'],
      bootCompleted: false,
      errorsDetected: []
    },
    {
      stageIndex: 2,
      stageName: 'Service & Integration Layer',
      agentIds: ['backend-agent', 'synthesis-agent', 'health-agent'],
      bootCompleted: false,
      errorsDetected: []
    },
    {
      stageIndex: 3,
      stageName: 'Interaction & Quality Layer',
      agentIds: ['frontend-agent', 'qa-agent', 'design-agent'],
      bootCompleted: false,
      errorsDetected: []
    }
  ];

  static getInstance(): AgentStartupSequencer {
    if (!AgentStartupSequencer.instance) {
      AgentStartupSequencer.instance = new AgentStartupSequencer();
    }
    return AgentStartupSequencer.instance;
  }

  getStages(): StartupStageInfo[] {
    return this.stages;
  }

  getCurrentStageIndex(): number {
    return this.currentStageIndex;
  }

  /**
   * Run high-integrity sequential boot.
   */
  async executeFullSequence(): Promise<boolean> {
    const lifecycle = AgentLifecycleManager.getInstance();
    this.currentStageIndex = 0;

    for (const stage of this.stages) {
      stage.bootCompleted = false;
      stage.errorsDetected = [];
      
      const bootPromises = stage.agentIds.map(id => {
        return new Promise<void>((resolve) => {
          try {
            const success = lifecycle.bootAgent(id);
            if (!success) {
              stage.errorsDetected.push(`No registry template exists for Agent '${id}'`);
            }
          } catch (e: any) {
            stage.errorsDetected.push(`Boot failed for '${id}': ${e.message}`);
          }
          // Simulate latency in process spin-up
          setTimeout(resolve, 300);
        });
      });

      await Promise.all(bootPromises);
      stage.bootCompleted = stage.errorsDetected.length === 0;
      
      if (!stage.bootCompleted) {
        // Enforce fallback behavior if a foundation layer fails
        return false;
      }
      this.currentStageIndex++;
    }

    return true;
  }
}
