import { SecurityStatus } from './governance';

export interface SecurityScanResult {
  scanId: string;
  timestamp: string;
  status: SecurityStatus;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical' | string;
  findings: {
    type: string;
    description: string;
    severity: string;
    location?: string;
  }[];
  warnings: any[];
  reviewerId?: string;
  reviewerName?: string;
  approvalAt?: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  securityStatus: SecurityStatus;
  category: string;
  uploadedAt: string;
  metadata?: {
    lastModified?: number;
    extension?: string;
    description?: string;
    mimeType?: string;
    hash?: string;
    origin?: 'user' | 'system' | 'workflow' | 'repository';
    projectId?: string;
    workflowId?: string;
  };
  securityResult?: SecurityScanResult;
}

export interface URLScanResult {
  scanId: string;
  url: string;
  timestamp: string;
  status: SecurityStatus;
  riskLevel: string;
  protocol: string;
  domain: string;
  isInternal: boolean;
  isShortened: boolean;
  redirects: string[];
  findings: any[];
  reviewerId?: string;
  approvalAt?: string;
}
