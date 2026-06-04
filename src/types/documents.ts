export type DocType = 'spreadsheet' | 'document' | 'presentation' | 'pdf';

export interface BaseDocSchema {
  type: DocType;
  fileName: string;
  title: string;
}

export interface SpreadsheetSchema extends BaseDocSchema {
  type: 'spreadsheet';
  sheets: {
    name: string;
    columns: string[];
    rows: any[][];
    formulas?: {
      cell: string;
      formula: string;
    }[];
    styling?: {
      headerColor?: string;
      alternatingRows?: boolean;
    };
  }[];
}

export interface WordDocSchema extends BaseDocSchema {
  type: 'document';
  sections: {
    heading?: string;
    level?: number;
    content: string | string[];
    type?: 'text' | 'list' | 'table';
    tableData?: {
      headers: string[];
      rows: string[][];
    };
  }[];
}

export interface PresentationSchema extends BaseDocSchema {
  type: 'presentation';
  slides: {
    title: string;
    subtitle?: string;
    content: string[];
    layout?: 'title' | 'content' | 'two-column';
    notes?: string;
  }[];
}

export interface PDFSchema extends BaseDocSchema {
  type: 'pdf';
  layout: 'standard' | 'invoice' | 'report';
  header?: {
    logo?: string;
    companyName: string;
    address?: string;
  };
  body: {
    type: 'text' | 'table' | 'heading';
    data: any;
  }[];
  footer?: string;
}

export type AnyDocSchema = SpreadsheetSchema | WordDocSchema | PresentationSchema | PDFSchema;
