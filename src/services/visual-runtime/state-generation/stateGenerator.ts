/**
 * DYNAMIC CORE STATE SCHEMES GENERATOR
 * Synthesizes default model values, initial records, validation results, loading indicators,
 * and pre-packaged mock payloads, completely isolated from global production states.
 */

import { OperationalEntity, StateStoreModel } from "../runtime-models/runtimeModels";

export class StateGenerator {
  /**
   * Generates a fully compliant initial playground dataset for entities
   */
  static generateDefaultStateStore(entity: OperationalEntity): StateStoreModel {
    const mockRecords = this.getMockRecordsForEntity(entity.id);
    
    return {
      entityId: entity.id,
      activeRecords: mockRecords,
      recordCount: mockRecords.length,
      loading: false,
      error: null,
      selectedId: mockRecords.length > 0 ? (mockRecords[0].id || mockRecords[0].invoiceNumber || mockRecords[0].bookingId || mockRecords[0].sku || mockRecords[0].taskId || mockRecords[0].ticketId || mockRecords[0].workflowId || mockRecords[0].logId) : null
    };
  }

  /**
   * Helper mock payloads providing rich client ledger feedback
   */
  private static getMockRecordsForEntity(entityId: string): any[] {
    const now = new Date();
    
    switch (entityId) {
      case 'ent-staff':
        return [
          { id: "stf-001", fullName: "Alex Rivera", role: "Super Admin", email: "alex@edya.io" },
          { id: "stf-002", fullName: "Taylor Smith", role: "Fulfillment Clerk", email: "taylor@edya.io" }
        ];
      case 'ent-customer':
        return [
          { id: "cust-901", companyName: "Summit Solutions Corp", contactName: "Rachel Greene", email: "rgreene@summit.org", lifecycleStage: "paying_customer", dealSize: 12500 },
          { id: "cust-902", companyName: "Hyperion Labs LLC", contactName: "Charles Foster", email: "charles@hyperion.io", lifecycleStage: "contact", dealSize: 4500 }
        ];
      case 'ent-product':
        return [
          { sku: "SKU-9021", itemName: "High-Dose Focus Capsule", retailPrice: 49.99, stockLevel: 420 },
          { sku: "SKU-1851", itemName: "Aero-Brutal Glass Vials", retailPrice: 120.00, stockLevel: 80 }
        ];
      case 'ent-invoice':
        return [
          { invoiceNumber: "INV-2026-01", subtotal: 169.99, tax: 13.60, totalAmount: 183.59, paymentCompleted: true },
          { invoiceNumber: "INV-2026-02", subtotal: 49.99, tax: 4.00, totalAmount: 53.99, paymentCompleted: false }
        ];
      case 'ent-appointment':
        return [
          { bookingId: "book-1", customerName: "Sarah Connor", startsAt: new Date(now.getTime() + 1000 * 3600 * 24).toISOString(), endsAt: new Date(now.getTime() + 1000 * 3600 * 25).toISOString(), durationMinutes: 60, roomAsset: "Kiosk Booth A" },
          { bookingId: "book-2", customerName: "John Doe", startsAt: new Date(now.getTime() + 1000 * 3600 * 26).toISOString(), endsAt: new Date(now.getTime() + 1000 * 3600 * 27).toISOString(), durationMinutes: 60, roomAsset: "Room 102" }
        ];
      case 'ent-task':
        return [
          { taskId: "tsk-01", taskSummary: "Audit External Calendar OAuth scopes setup inside Visual Settings panel", isResolved: true, assignedStaffId: "stf-001" },
          { taskId: "tsk-02", taskSummary: "Inject transactional sandbox simulation callback functions to Stripe ledger UI", isResolved: false, assignedStaffId: "stf-002" }
        ];
      case 'ent-ticket':
        return [
          { ticketId: "tkt-101", subject: "Checkout terminal throwing standard iframe cross-origin warnings on Stripe redirect", status: "open", priority: "high", customerId: "cust-901", assignedStaffId: "stf-001" },
          { ticketId: "tkt-102", subject: "Webhook callback delay from External calendar API synchronisation", status: "pending", priority: "medium", customerId: "cust-902", assignedStaffId: "stf-002" }
        ];
      case 'ent-workflow':
        return [
          { workflowId: "wf-sales", name: "Standard Checkout Pipeline Fulfiller", currentStepIndex: 1, isAutomated: true },
          { workflowId: "wf-triage", name: "Customer Support Ticket Escalation Router", currentStepIndex: 0, isAutomated: false }
        ];
      case 'ent-analytics':
        return [
          { logId: "log-1", metricName: "api_conduit_throughput", metricValue: 3420, recordedAt: now.toISOString() },
          { logId: "log-2", metricName: "stripe_payment_success_rate", metricValue: 0.992, recordedAt: now.toISOString() },
          { logId: "log-3", metricName: "sandbox_execution_violations", metricValue: 0, recordedAt: now.toISOString() }
        ];
      default:
        return [];
    }
  }

  /**
   * Simulates full sandboxed CRUD mutations returning the compiled store result
   */
  static insertRecord(store: StateStoreModel, record: any): StateStoreModel {
    const copy = [...store.activeRecords, record];
    return {
      ...store,
      activeRecords: copy,
      recordCount: copy.length,
      loading: false
    };
  }

  static deleteRecord(store: StateStoreModel, id: string): StateStoreModel {
    const copy = store.activeRecords.filter(r => (
      r.id !== id && 
      r.invoiceNumber !== id && 
      r.bookingId !== id && 
      r.sku !== id && 
      r.taskId !== id &&
      r.ticketId !== id &&
      r.workflowId !== id &&
      r.logId !== id
    ));
    return {
      ...store,
      activeRecords: copy,
      recordCount: copy.length,
      selectedId: store.selectedId === id ? (copy.length > 0 ? (copy[0].id || copy[0].invoiceNumber || copy[0].bookingId || copy[0].sku || copy[0].taskId || copy[0].ticketId || copy[0].workflowId || copy[0].logId) : null) : store.selectedId
    };
  }
}
