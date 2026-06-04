/**
 * RUNTIME ENTITY MODELS AND SCHEMAS
 * Defines system entity schemas, data fields types, validation patterns,
 * and standard structures for CRUD state orchestration.
 */

export type FieldDataType = 'string' | 'number' | 'boolean' | 'date' | 'email' | 'currency' | 'uuid';

export interface DataField {
  name: string;
  type: FieldDataType;
  required: boolean;
  defaultValue?: any;
  validationRegex?: string;
  isPrimaryKey?: boolean;
}

export interface OperationalEntity {
  id: string;
  name: string;      // e.g. "Customer", "Appointment"
  pluralName: string;
  description: string;
  fields: DataField[];
  estimatedVolume: 'Low' | 'Medium' | 'High';
}

export interface EntityRelationship {
  id: string;
  sourceEntityId: string; // e.g. Customer ID
  targetEntityId: string; // e.g. Appointment ID
  type: 'one_to_one' | 'one_to_many' | 'many_to_many';
  description: string;
  confidence: number; // probability between 0 and 1
}

export interface StateStoreModel {
  entityId: string;
  activeRecords: any[];
  recordCount: number;
  loading: boolean;
  error: string | null;
  selectedId: string | null;
}
