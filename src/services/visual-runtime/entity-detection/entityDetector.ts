/**
 * SEMANTIC ENTITY DETECTION ENGINE
 * Automatically infers operational system data entities (e.g. Appointments, Customers, Invoices)
 * by digesting layout schemas, form labels, headers, and UI semantics.
 */

import { DesignSchema } from "../../../types/design";
import { OperationalEntity, DataField } from "../runtime-models/runtimeModels";

export class EntityDetector {
  /**
   * Infers database and model entities based on titles, keywords, and screens metadata
   */
  static detectEntitiesFromSchema(schema: DesignSchema): OperationalEntity[] {
    const textContext = `${schema.project} ${schema.description} ${schema.screens.map(s => s.name).join(' ')}`.toLowerCase();
    const entities: OperationalEntity[] = [];

    // All operational systems have a baseline User/Staff profile
    entities.push({
      id: "ent-staff",
      name: "StaffMember",
      pluralName: "StaffMembers",
      description: "Personnel authorised to manage operations, log transactions and alter appointments.",
      estimatedVolume: "Low",
      fields: [
        { name: "id", type: "uuid", required: true, isPrimaryKey: true },
        { name: "fullName", type: "string", required: true },
        { name: "role", type: "string", required: true, defaultValue: "operator" },
        { name: "email", type: "email", required: true, validationRegex: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" }
      ]
    });

    // CRM elements -> Customers
    if (textContext.includes('crm') || textContext.includes('customer') || textContext.includes('contact') || textContext.includes('lead')) {
      entities.push({
        id: "ent-customer",
        name: "Customer",
        pluralName: "Customers",
        description: "Core client ledger profile representing leads and synced customer contact records.",
        estimatedVolume: "Medium",
        fields: [
          { name: "id", type: "uuid", required: true, isPrimaryKey: true },
          { name: "companyName", type: "string", required: true },
          { name: "contactName", type: "string", required: true },
          { name: "email", type: "email", required: true },
          { name: "lifecycleStage", type: "string", required: true, defaultValue: "lead" },
          { name: "dealSize", type: "currency", required: false, defaultValue: 0 }
        ]
      });
      
      entities.push({
        id: "ent-pipeline-stage",
        name: "PipelineStage",
        pluralName: "PipelineStages",
        description: "Process pipeline checkpoints mapping business conversion stages.",
        estimatedVolume: "Low",
        fields: [
          { name: "stageId", type: "string", required: true, isPrimaryKey: true },
          { name: "displayName", type: "string", required: true },
          { name: "probabilityWeight", type: "number", required: true, defaultValue: 0.1 }
        ]
      });
    }

    // POS / Sales -> Products, Invoices, Transactions
    if (textContext.includes('pos') || textContext.includes('checkout') || textContext.includes('sales') || textContext.includes('register') || textContext.includes('invoice')) {
      entities.push({
        id: "ent-product",
        name: "Product",
        pluralName: "Products",
        description: "Catalogue item record detailing item names, barcode indexes, dimensions, and wholesale inventory counts.",
        estimatedVolume: "High",
        fields: [
          { name: "sku", type: "string", required: true, isPrimaryKey: true },
          { name: "itemName", type: "string", required: true },
          { name: "retailPrice", type: "currency", required: true },
          { name: "stockLevel", type: "number", required: true, defaultValue: 100 }
        ]
      });

      entities.push({
        id: "ent-invoice",
        name: "Invoice",
        pluralName: "Invoices",
        description: "Fulfillment transaction bills generated on terminal checkouts.",
        estimatedVolume: "High",
        fields: [
          { name: "invoiceNumber", type: "string", required: true, isPrimaryKey: true },
          { name: "subtotal", type: "currency", required: true },
          { name: "tax", type: "currency", required: true },
          { name: "totalAmount", type: "currency", required: true },
          { name: "paymentCompleted", type: "boolean", required: true, defaultValue: false }
        ]
      });
    }

    // Scheduling / Calendar -> Appointments
    if (textContext.includes('booking') || textContext.includes('appointment') || textContext.includes('calendar') || textContext.includes('schedule') || textContext.includes('reserve')) {
      entities.push({
        id: "ent-appointment",
        name: "Appointment",
        pluralName: "Appointments",
        description: "Locked calendar block details marking scheduling appointments.",
        estimatedVolume: "Medium",
        fields: [
          { name: "bookingId", type: "uuid", required: true, isPrimaryKey: true },
          { name: "customerName", type: "string", required: true },
          { name: "startsAt", type: "date", required: true },
          { name: "endsAt", type: "date", required: true },
          { name: "durationMinutes", type: "number", required: true, defaultValue: 60 },
          { name: "roomAsset", type: "string", required: false, defaultValue: "Room A" }
        ]
      });
    }

    // Tickets / Incidents -> Support Tickets
    if (textContext.includes('ticket') || textContext.includes('issue') || textContext.includes('support') || textContext.includes('help') || textContext.includes('incident')) {
      entities.push({
        id: "ent-ticket",
        name: "SupportTicket",
        pluralName: "SupportTickets",
        description: "Customer service issue logs keeping track of resolutions and assigned personnel.",
        estimatedVolume: "Medium",
        fields: [
          { name: "ticketId", type: "uuid", required: true, isPrimaryKey: true },
          { name: "subject", type: "string", required: true },
          { name: "status", type: "string", required: true, defaultValue: "open" },
          { name: "priority", type: "string", required: true, defaultValue: "medium" },
          { name: "customerId", type: "string", required: false },
          { name: "assignedStaffId", type: "string", required: false }
        ]
      });
    }

    // Workflows / Pipelines -> Operational Workflows
    if (textContext.includes('workflow') || textContext.includes('process') || textContext.includes('pipeline') || textContext.includes('jobs')) {
      entities.push({
        id: "ent-workflow",
        name: "OperationalWorkflow",
        pluralName: "OperationalWorkflows",
        description: "Functional workflow mapping representing sequencial business state steps.",
        estimatedVolume: "Low",
        fields: [
          { name: "workflowId", type: "string", required: true, isPrimaryKey: true },
          { name: "name", type: "string", required: true },
          { name: "currentStepIndex", type: "number", required: true, defaultValue: 0 },
          { name: "isAutomated", type: "boolean", required: true, defaultValue: true }
        ]
      });
    }

    // Analytics / Reports -> Analytics Records
    if (textContext.includes('analytics') || textContext.includes('metrics') || textContext.includes('logs') || textContext.includes('report') || textContext.includes('usage') || textContext.includes('telemetry')) {
      entities.push({
        id: "ent-analytics",
        name: "AnalyticsRecord",
        pluralName: "AnalyticsRecords",
        description: "Time-series database logs registering operational usage statistics and throughput analytics.",
        estimatedVolume: "High",
        fields: [
          { name: "logId", type: "uuid", required: true, isPrimaryKey: true },
          { name: "metricName", type: "string", required: true },
          { name: "metricValue", type: "number", required: true, defaultValue: 0 },
          { name: "recordedAt", type: "date", required: true }
        ]
      });
    }

    // Fallback operational entity if nothing else matched -> Tasks Ledger
    if (entities.length <= 1) {
      entities.push({
        id: "ent-task",
        name: "Task",
        pluralName: "Tasks",
        description: "Operation action checklist item detailing statuses, urgency weighting, and owners.",
        estimatedVolume: "Medium",
        fields: [
          { name: "taskId", type: "uuid", required: true, isPrimaryKey: true },
          { name: "taskSummary", type: "string", required: true },
          { name: "isResolved", type: "boolean", required: true, defaultValue: false },
          { name: "assignedStaffId", type: "string", required: false }
        ]
      });
    }

    return entities;
  }
}
