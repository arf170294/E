/**
 * SANDBOXED RUNTIME EVENT BUS
 * Emits and intercepts system-wide component triggers (e.g. form fields validation,
 * workflows failures, Stripe callback approvals). Kept isolated from global App lifecycle.
 */

export interface SimulationEvent {
  id: string;
  sourceNodeId: string;
  eventName: string;
  timestamp: string;
  payload: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
}

export class RuntimeEventManager {
  private static STORAGE_KEY = "edya_runtime_sim_events";

  /**
   * Dispatches a fresh event simulation and returns log tracing feedback
   */
  static triggerEvent(nodeId: string, nodeTitle: string, actionName: string): SimulationEvent {
    const freshId = `evt-${Math.random().toString(36).substr(2, 5)}`;
    const now = new Date().toISOString();
    
    let type: SimulationEvent['type'] = 'SUCCESS';
    let payload = "";

    if (actionName.includes("Stripe") || actionName.includes("Payment")) {
      payload = JSON.stringify({ transactionId: `ch_${Math.random().toString(36).substr(2, 8).toUpperCase()}`, status: "succeeded", settlement: "USD 249.00" }, null, 2);
    } else if (actionName.includes("Calendar") || actionName.includes("Reservation")) {
      payload = JSON.stringify({ calendarLockId: `lock_${Math.random().toString(36).substr(2, 6)}`, resource: "Room B", duration: "60min" }, null, 2);
    } else if (actionName.includes("CRM") || actionName.includes("Lead")) {
      payload = JSON.stringify({ syncedAccountCount: 1, upsertId: "lead_918231", syncTimestamp: now }, null, 2);
    } else {
      payload = JSON.stringify({ trigger: "user_click_action", elementId: nodeId, complianceRating: "100%" }, null, 2);
    }

    return {
      id: freshId,
      sourceNodeId: nodeId,
      eventName: `${nodeTitle} triggered [${actionName}]`,
      timestamp: now,
      payload,
      type
    };
  }
}
