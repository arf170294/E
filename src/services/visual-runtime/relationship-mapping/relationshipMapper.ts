/**
 * SEMANTIC RELATIONSHIP INTELLIGENCE MAPPER
 * infers entity-to-entity transactional bounds and dependency connections (e.g. Customer -> Invoice)
 */

import { OperationalEntity, EntityRelationship } from "../runtime-models/runtimeModels";

export class RelationshipMapper {
  /**
   * Infers primary keys linkage relationships between known active model nodes
   */
  static inferEntityRelationships(entities: OperationalEntity[]): EntityRelationship[] {
    const relationships: EntityRelationship[] = [];
    const ids = entities.map(e => e.id);

    // If Staff & Task exist
    if (ids.includes('ent-staff') && ids.includes('ent-task')) {
      relationships.push({
        id: "rel-staff-task",
        sourceEntityId: "ent-staff",
        targetEntityId: "ent-task",
        type: "one_to_many",
        description: "Authorise staff members to pick and fulfill sequential outstanding checklist items.",
        confidence: 0.92
      });
    }

    // If Customer & Invoice exist
    if (ids.includes('ent-customer') && ids.includes('ent-invoice')) {
      relationships.push({
        id: "rel-customer-invoice",
        sourceEntityId: "ent-customer",
        targetEntityId: "ent-invoice",
        type: "one_to_many",
        description: "Links billed invoices back to customer profile histories.",
        confidence: 0.96
      });
    }

    // If Customer & Appointment exist
    if (ids.includes('ent-customer') && ids.includes('ent-appointment')) {
      relationships.push({
        id: "rel-customer-appointment",
        sourceEntityId: "ent-customer",
        targetEntityId: "ent-appointment",
        type: "one_to_many",
        description: "Tracks double-booking schedule records against specified contact cards.",
        confidence: 0.95
      });
    }

    // If Product & Invoice exist (many-to-many through line items)
    if (ids.includes('ent-product') && ids.includes('ent-invoice')) {
      relationships.push({
        id: "rel-product-invoice",
        sourceEntityId: "ent-product",
        targetEntityId: "ent-invoice",
        type: "many_to_many",
        description: "Maps catalogue quantities loaded in order ticket invoice streams.",
        confidence: 0.88
      });
    }

    // Customer -> Tickets
    if (ids.includes('ent-customer') && ids.includes('ent-ticket')) {
      relationships.push({
        id: "rel-customer-ticket",
        sourceEntityId: "ent-customer",
        targetEntityId: "ent-ticket",
        type: "one_to_many",
        description: "Assigned customer service logs mapping customer tickets to profile card databases.",
        confidence: 0.94
      });
    }

    // Staff -> Tickets
    if (ids.includes('ent-staff') && ids.includes('ent-ticket')) {
      relationships.push({
        id: "rel-staff-ticket",
        sourceEntityId: "ent-staff",
        targetEntityId: "ent-ticket",
        type: "one_to_many",
        description: "Assigns support triage tickets to internal customer success staff representatives.",
        confidence: 0.91
      });
    }

    // Workflow -> Tasks
    if (ids.includes('ent-workflow') && ids.includes('ent-task')) {
      relationships.push({
        id: "rel-workflow-task",
        sourceEntityId: "ent-workflow",
        targetEntityId: "ent-task",
        type: "one_to_many",
        description: "Orchestrates step tasks and pipeline check transitions inside explicit workflow nodes.",
        confidence: 0.95
      });
    }

    // Invoice -> Analytics (sales tracking)
    if (ids.includes('ent-invoice') && ids.includes('ent-analytics')) {
      relationships.push({
        id: "rel-invoice-analytics",
        sourceEntityId: "ent-invoice",
        targetEntityId: "ent-analytics",
        type: "one_to_many",
        description: "Enables recording transactional KPIs and analytics telemetry updates for invoice volumes.",
        confidence: 0.87
      });
    }

    return relationships;
  }
}
