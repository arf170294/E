/**
 * RUNTIME EXECUTION SIMULATION ENGINE
 * Orchestrates step-by-step procedural executions for different flows,
 * mimicking live server status and API behaviors.
 */

import { SystemIntentType } from '../runtime-models/intentModels';
import { SimulationResult, SimulationStepResult } from '../runtime-models/executionModels';

export class ExecutionSimulator {
  /**
   * Run a sandboxed execution simulation based on the intent mode and simulated connector state failures.
   */
  static runSimulation(
    intent: SystemIntentType,
    forceConnectorFailure: 'none' | 'timeout' | 'auth_expired' | 'rate_limited' | 'permission_error'
  ): SimulationResult {
    const steps: SimulationStepResult[] = [];
    let stepIndex = 1;

    // Helper to log a cohesive step
    const addStep = (
      nodeId: string,
      nodeTitle: string,
      actionTaken: string,
      status: 'success' | 'warning' | 'error',
      logs: string[],
      connectorInvolved?: string,
      connectorStatus?: 'alive' | 'timeout' | 'auth_expired' | 'rate_limited'
    ) => {
      steps.push({
        stepIndex: stepIndex++,
        nodeId,
        nodeTitle,
        actionTaken,
        status,
        logs,
        connectorInvolved,
        connectorStatus
      });
    };

    switch (intent) {
      case 'booking': {
        addStep("ui-slot-selector", "Calendar Slot Trigger", "User selects physical calendar slot: Friday 14:00 PM for Staff ID #441", "success", [
          "REGISTERED USER SELECTION FROM GRID ACTION",
          "QUERY ACTIVE COHORT ROSTER FOR ID #441",
          "COLLISION DETECTION PASSED FOR SELECTED TIMESTAMP"
        ]);

        if (forceConnectorFailure !== 'none') {
          const map = this.mapFailStatus(forceConnectorFailure);
          addStep("conn-external-calendar", "External Calendar API Connection", "Relay booked slot to external External Calendar API", "error", [
            `ERROR: Failed to establish handshake with API gateway.`,
            `DIAGNOSTIC: ${forceConnectorFailure.toUpperCase()}`,
            "ACTION FAILED: Event entry writing aborted."
          ], "External Calendar v2", map);
          return {
            flowName: "Smart Slots Booking Flow",
            success: false,
            totalSteps: steps.length,
            steps,
            overallSummary: "Slots Selection process aborted: calendar connector raised operational signal faults."
          };
        }

        addStep("conn-external-calendar", "External Calendar API Connection", "Relay booked slot to external External Calendar API", "success", [
          "SECURE OAUTH HANDSHAKE INITIATE - COMPLETE",
          "INSERT EVENT ID: gcal-8129-x99 IN CALENDAR 'PRIMARY'",
          "STRETCH TIMINGS VALIDATION RESOLVED"
        ], "External Calendar v2", "alive");

        addStep("notify-dispatcher", "Transaction Automated Dispatcher", "Publish booking transaction receipts to active ledger & dispatch customer email", "success", [
          "LEDGER SAVE OK FOR ENT-APPOINTMENT TRANSACTION",
          "TRIGGER POSTMARK BULK MAILER DISPATCH",
          "BOOKING FLOW CONCLUDING NATIVE REDIRECT"
        ]);

        return {
          flowName: "Smart Slots Booking Flow",
          success: true,
          totalSteps: steps.length,
          steps,
          overallSummary: "Appointment slot fully checked and locked into External Calendar successfully."
        };
      }

      case 'pos': {
        addStep("ui-cart", "Transactional Checkout UI", "Compile cart line items: SKU-9901 (Core Widget), SKU-8801 (Sleeve Case)", "success", [
          "CART TALLY COMPILED: Net $54.00, VAT $10.80, Total $64.80",
          "INVENTORY BUFFER PRE-RESERVATION LOCK"
        ]);

        if (forceConnectorFailure !== 'none') {
          const map = this.mapFailStatus(forceConnectorFailure);
          addStep("conn-stripe", "Stripe Checkout API Connection", "Initiate secure Stripe Checkout Payment Intent", "error", [
            `CONNECTION EXITED UNEXPECTEDLY`,
            `GATEWAY SIGNAL STATUS: ${forceConnectorFailure.toUpperCase()}`,
            "ACTION FAILED: Incomplete client session. Cart remained pending."
          ], "Stripe Payment Gateway", map);
          return {
            flowName: "Stripe Online Checkout Flow",
            success: false,
            totalSteps: steps.length,
            steps,
            overallSummary: "Checkout aborted: payment terminal returned transaction failure flags."
          };
        }

        addStep("conn-stripe", "Stripe Checkout API Connection", "Initiate secure Stripe Checkout Payment Intent", "success", [
          "PAYMENT_INTENT_CREATED: pi_1829987910",
          "CARD AUTHENTICATED VERIFIED VIA Web3D-Secure 2.0",
          "TRANSACTION CAPTURE DETECTED (AMOUNT: $64.80)"
        ], "Stripe Payment Gateway", "alive");

        addStep("inv-adjuster", "Atomic Inventory Sync", "Transmit item stock decrements to DB", "success", [
          "SQL COMMITTED - SKU-9901 (Qty -1)",
          "SQL COMMITTED - SKU-8801 (Qty -1)",
          "TRIGGER SUCCESSFUL LEDGER WRITE FOR ENT-INVOICE ID #inv-998"
        ]);

        return {
          flowName: "Stripe Online Checkout Flow",
          success: true,
          totalSteps: steps.length,
          steps,
          overallSummary: "Invoice transactions resolved and card captured securely with live inventory update."
        };
      }

      case 'crm': {
        addStep("ui-intake", "Lead Intake Interface", "Submit prospect form with name 'A. Rehman', enterprise email, priority status", "success", [
          "EXTRACTED FORM PARAMETERS",
          "CLEANED STRINGS & VALIDATED ENVELOPE FORMAT"
        ]);

        if (forceConnectorFailure !== 'none') {
          const map = this.mapFailStatus(forceConnectorFailure);
          addStep("conn-hubspot", "Hubspot CRM API Connection", "Push conversion prospect record payload to secondary database Hubspot Account", "error", [
            `CRM CONNECTOR FAILED TO LOAD RESOURCE`,
            `ERROR CODE: HUBSPOT_${forceConnectorFailure.toUpperCase()}`,
            "FAILSAFE REDIRECT: Event deferred to memory fallback queues."
          ], "Hubspot Sync Port", map);
          return {
            flowName: "CRM Pipeline Lead Registration Flow",
            success: false,
            totalSteps: steps.length,
            steps,
            overallSummary: "CRM intake flow exited in fault status. Failed to sync contact info with external endpoints."
          };
        }

        addStep("conn-hubspot", "Hubspot CRM API Connection", "Push conversion prospect record payload to secondary database Hubspot Account", "success", [
          "CONTACT UPSERT SUCCESS: hubspot_id_8821",
          "CORRELATED STAGE TRANSITION: PIPELINE_STAGE_PROSPECT"
        ], "Hubspot Sync Port", "alive");

        addStep("notif-broadcast", "Slack Alert Webhook Dispatcher", "Relay alert to sales channel", "success", [
          "SLACK WEBHOOK RESPONSE 200 OK",
          "ALERTS CHANNEL DISPATCH COMPLETE"
        ]);

        return {
          flowName: "CRM Pipeline Lead Registration Flow",
          success: true,
          totalSteps: steps.length,
          steps,
          overallSummary: "Lead ingested, external Salesforce/Hubspot synced, and webhook alerts fully logged."
        };
      }

      case 'support': {
        addStep("ui-ticket-form", "Triage Incident Intake", "Customer reports incident: 'Database connectivity error on workspace portal'", "success", [
          "EXTRACTED KEYWORDS: [database, connectivity, error]",
          "GENERATED BASE INCIDENT PRIORITY VALUE: CRITICAL SLA RUN"
        ]);

        if (forceConnectorFailure !== 'none') {
          const map = this.mapFailStatus(forceConnectorFailure);
          addStep("conn-jira", "Jira Service Desk Gateway Connection", "Map and register high-priority ticket on Zenticket/Jiradesk", "error", [
            `ERROR: Support agent token rejected or timed out.`,
            `DIAGNOSTIC EXCEPTION: ${forceConnectorFailure.toUpperCase()}`,
            "WARNING: Incident buffered locally only. Target dispatcher is offline."
          ], "Zenticket Integrator", map);
          return {
            flowName: "Support SLA Incident Escalation",
            success: false,
            totalSteps: steps.length,
            steps,
            overallSummary: "Triage process incomplete. Incident could not map to Jira support desks."
          };
        }

        addStep("conn-jira", "Jira Service Desk Gateway Connection", "Map and register high-priority ticket on Zenticket/Jiradesk", "success", [
          "STAMPED JIRA INCIDENT KEY: PROD-10902",
          "SLA START: 30 MINUTES DISPATCH COUNTDOWN ACTIVE"
        ], "Zenticket Integrator", "alive");

        addStep("agent-router", "Workload Auto-Balancer Manager", "Assign ticket to priority technician queue", "success", [
          "QUERY METRICS FOR ACTIVE STAFF AV",
          "ROUTING TO OPERATOR ID #21 (SLA STATUS: GREEN)"
        ]);

        return {
          flowName: "Support SLA Incident Escalation",
          success: true,
          totalSteps: steps.length,
          steps,
          overallSummary: "High importance support ticket classified, pushed to ZenDesk, and assigned safely."
        };
      }

      default: {
        addStep("ui-generic", "Sandbox Application Intake", "Inward boundary simulation step initiated", "success", [
          "PARSING FOOTPRINT",
          "MAPPED ACTION HOOK PARAMETERS"
        ]);

        if (forceConnectorFailure !== 'none') {
          const map = this.mapFailStatus(forceConnectorFailure);
          addStep("conn-generic", "Target Sandbox Mock Connection", "Simulating standard request callback sequence", "error", [
            `TIMEOUT OR EXPIRED ACCESS TO BOUNDARY PARAMS: ${forceConnectorFailure.toUpperCase()}`
          ], "API Controller", map);
          return {
            flowName: "Generic Event Simulation Loop",
            success: false,
            totalSteps: steps.length,
            steps,
            overallSummary: "Event execution halted during boundary checking simulation phase."
          };
        }

        addStep("conn-generic", "Target Sandbox Mock Connection", "Simulating standard request callback sequence", "success", [
          "API HANDSHAKE RECEPTIVE STATUS FOR TEST FLOWS"
        ], "API Controller", "alive");

        return {
          flowName: "Generic Event Simulation Loop",
          success: true,
          totalSteps: steps.length,
          steps,
          overallSummary: "Sandbox visual interaction completed simulation paths without anomalies."
        };
      }
    }
  }

  private static mapFailStatus(f: 'timeout' | 'auth_expired' | 'rate_limited' | 'permission_error'): 'timeout' | 'auth_expired' | 'rate_limited' {
    if (f === 'timeout') return 'timeout';
    if (f === 'auth_expired') return 'auth_expired';
    return 'rate_limited';
  }
}
