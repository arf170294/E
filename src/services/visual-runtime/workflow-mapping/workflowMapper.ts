/**
 * WORKFLOW-AWARE UI MAPPING INTERPOLATOR
 * Governs the execution sequences of complex workflows (such as booking pipelines,
 * point-of-sale receipting, and real-time CRM updates).
 */

export interface WorkflowStep {
  id: string;
  name: string;
  order: number;
  status: 'pending' | 'active' | 'completed' | 'failed';
  workerType: 'Connector' | 'AI_Agent' | 'User_Input';
  description: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  intent: 'booking' | 'crm' | 'pos' | 'analytics' | 'admin';
  steps: WorkflowStep[];
  isLocked: boolean;
}

export class WorkflowMapper {
  /**
   * Generates a structural process workflow map relative to operational runtime targets
   */
  static generateWorkflow(intent: 'booking' | 'crm' | 'pos' | 'analytics' | 'admin'): WorkflowDefinition {
    const freshId = `wf-${intent}-${Math.random().toString(36).substr(2, 5)}`;
    
    switch (intent) {
      case 'crm':
        return {
          id: freshId,
          name: "Enterprise Account Lifecycle Qualification",
          intent: "crm",
          isLocked: false,
          steps: [
            { id: `${freshId}-s1`, name: "Ingest Lead Information", order: 1, status: "completed", workerType: "User_Input", description: "Collect basic customer name, email and phone strings." },
            { id: `${freshId}-s2`, name: "Validate CRM Database Matches", order: 2, status: "active", workerType: "Connector", description: "Run automated search querying active Salesforce directories." },
            { id: `${freshId}-s3`, name: "Determine AI Pipeline tier", order: 3, status: "pending", workerType: "AI_Agent", description: "Classify priority using Core business potential grading models." }
          ]
        };

      case 'pos':
        return {
          id: freshId,
          name: "Point of Sale Checkout Sequence",
          intent: "pos",
          isLocked: true,
          steps: [
            { id: `${freshId}-s1`, name: "Aggregate Shopping Cart Items", order: 1, status: "completed", workerType: "User_Input", description: "Parse clicked catalogue inputs and compute tax." },
            { id: `${freshId}-s2`, name: "Stripe Terminal Authorise", order: 2, status: "pending", workerType: "Connector", description: "Submit secure tokens directly using custom payment routes." },
            { id: `${freshId}-s3`, name: "Sync Warehouse Ledger", order: 3, status: "pending", workerType: "Connector", description: "Deduct counts instantly post-payment to keep catalogues unified." }
          ]
        };

      case 'booking':
        return {
          id: freshId,
          name: "Calendar Slot Lock Synchronization",
          intent: "booking",
          isLocked: false,
          steps: [
            { id: `${freshId}-s1`, name: "Form Submission Intake", order: 1, status: "completed", workerType: "User_Input", description: "Confirm slot selections match bounds." },
            { id: `${freshId}-s2`, name: "Validate Double-Booking Rules", order: 2, status: "completed", workerType: "Connector", description: "Examine Calendar index logs for duplicate timestamps." },
            { id: `${freshId}-s3`, name: "Commit Lock Action", order: 3, status: "active", workerType: "Connector", description: "Write appointment block and trigger user SMS email." }
          ]
        };

      default:
        return {
          id: freshId,
          name: "Analytics Core Baseline Ingestion",
          intent: "analytics",
          isLocked: false,
          steps: [
            { id: `${freshId}-s1`, name: "Scrape Current Device Metrics", order: 1, status: "completed", workerType: "Connector", description: "Capture browser context strings and orientation limits." },
            { id: `${freshId}-s2`, name: "Calculate Rolling Averages", order: 2, status: "completed", workerType: "User_Input", description: "Compile standard metric sums locally before pushing updates." }
          ]
        };
    }
  }
}
