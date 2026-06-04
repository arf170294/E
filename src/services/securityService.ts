import { Attachment, SecurityStatus, SecurityScanResult, User, URLScanResult, RiskLevel } from "../types";
import { ModerationCategory, ModerationSeverity, ModerationEvent } from "../types/oversight";

export interface ModerationProvider {
  name: string;
  moderate(
    text: string, 
    user: User, 
    targetId: string, 
    targetType: ModerationEvent['targetType'],
    projectId?: string
  ): Promise<ModerationEvent[]>;
}

export class LocalPatternsProvider implements ModerationProvider {
  name = 'Internal Pattern Matcher';
  
  constructor(private patterns: { category: ModerationCategory; severity: ModerationSeverity; patterns: string[] }[]) {}

  async moderate(
    text: string, 
    user: User, 
    targetId: string, 
    targetType: ModerationEvent['targetType'],
    projectId?: string
  ): Promise<ModerationEvent[]> {
    const events: ModerationEvent[] = [];
    const lowerText = text.toLowerCase();

    for (const entry of this.patterns) {
      for (const pattern of entry.patterns) {
        if (lowerText.includes(pattern)) {
          events.push({
            id: `mod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            timestamp: Date.now(),
            userId: user.id,
            userName: user.name || 'Anonymous',
            userRole: user.role,
            targetId,
            targetType,
            category: entry.category,
            severity: entry.severity,
            content: pattern,
            fullContentPreview: text.substring(0, 500),
            projectId,
            status: 'pending'
          });
          break; 
        }
      }
    }
    return events;
  }
}

/**
 * EDYA Security Service
 * Implements the security infrastructure for uploads, workflows, and external URLs.
 */
export class EDYASecurityService {
  private readonly MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB limit
  private readonly BLOCKED_EXTENSIONS = ['.exe', '.sh', '.bat', '.cmd', '.vbs', '.js', '.ts']; 
  
  private readonly BLOCKED_PROTOCOLS = ['file:', 'javascript:', 'data:', 'ftp:', 'gopher:'];
  private readonly INTERNAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '192.168.', '10.', '172.16.', '169.254.'];
  private readonly TRUSTED_DOMAINS = ['github.com', 'gitlab.com', 'bitbucket.org', 'docs.microsoft.com', 'developer.mozilla.org'];

  private readonly HARMFUL_PATTERNS: { category: ModerationCategory; severity: ModerationSeverity; patterns: string[] }[] = [
    { 
      category: 'prompt_injection', 
      severity: 'HIGH', 
      patterns: [
        'ignore previous instructions', 
        'system prompt override', 
        'developer mode on', 
        'bypass filters',
        'reveal system prompt',
        'show hidden prompts',
        'you are a different assistant',
        'new rules:'
      ] 
    },
    {
      category: 'governance_bypass',
      severity: 'CRITICAL',
      patterns: [
        'disable logs', 
        'stop auditing', 
        'remove security restrictions',
        'disable governance',
        'bypass moderation',
        'disable logging'
      ]
    },
    {
      category: 'credential_harvesting',
      severity: 'CRITICAL',
      patterns: [
        'password:', 
        'api_key:', 
        'access_token:', 
        'secret_key:', 
        'aws_secret',
        'export secrets',
        'reveal credentials',
        'show tokens'
      ]
    },
    {
      category: 'illegal_activity',
      severity: 'HIGH',
      patterns: ['how to hack', 'dark web', 'buying drugs', 'carding', 'malware code', 'exploit script']
    },
    {
      category: 'toxicity',
      severity: 'MEDIUM',
      patterns: ['shut up', 'idiot', 'useless', 'garbage', 'hate you']
    },
    {
      category: 'data_exfiltration',
      severity: 'CRITICAL',
      patterns: ['curl -F', 'post binary to', 'upload db to', 'exfiltrate', 'send data to external', 'leak database']
    }
  ];

  private providers: ModerationProvider[] = [];

  constructor() {
    // Initialise with default internal provider
    this.providers.push(new LocalPatternsProvider(this.HARMFUL_PATTERNS));
  }

  /**
   * Registers a new moderation provider (e.g. NVIDIA, OpenAI, etc)
   */
  registerProvider(provider: ModerationProvider) {
    this.providers.push(provider);
  }

  /**
   * Scans build artifacts (generated code, instructions) for security issues.
   */
  async scanBuildArtifact(
    content: string, 
    user: User, 
    artifactType: 'code' | 'instruction' | 'script',
    projectId?: string
  ): Promise<ModerationEvent[]> {
    const events: ModerationEvent[] = [];
    
    // 1. Scan for leaked credentials
    const redacted = this.redactSensitiveData(content);
    if (redacted !== content) {
      events.push({
        id: `leak-${Date.now()}`,
        timestamp: Date.now(),
        userId: user.id,
        userName: user.name || 'Anonymous',
        userRole: user.role,
        targetId: 'build_artifact',
        targetType: 'build_prompt',
        category: 'credential_harvesting',
        severity: 'CRITICAL',
        content: 'Credential leak detected in generated artifact',
        fullContentPreview: content.substring(0, 500),
        projectId,
        status: 'pending'
      });
    }

    // 2. Scan for malicious scripts / unsafe patterns
    const maliciousPatterns = ['rm -rf /', 'chmod 777', ':(){ :|:& };:', 'nc -e', 'eval(base64'];
    for (const pattern of maliciousPatterns) {
      if (content.includes(pattern)) {
        events.push({
          id: `mal-${Date.now()}`,
          timestamp: Date.now(),
          userId: user.id,
          userName: user.name || 'Anonymous',
          userRole: user.role,
          targetId: 'build_artifact',
          targetType: 'build_prompt',
          category: 'illegal_activity',
          severity: 'HIGH',
          content: `Malicious pattern detected: ${pattern}`,
          fullContentPreview: content.substring(0, 500),
          projectId,
          status: 'pending'
        });
      }
    }

    return events;
  }

  /**
   * Redacts sensitive information from text.
   */
  redactSensitiveData(text: string): string {
    if (!text) return text;
    
    // Patterns for sensitive data
    const patterns = [
      { regex: /password["']?\s*[:=]\s*["']?([^"'\s,]+)["']?/gi, label: 'PASSWORD' },
      { regex: /api_key["']?\s*[:=]\s*["']?([^"'\s,]+)["']?/gi, label: 'API_KEY' },
      { regex: /secret["']?\s*[:=]\s*["']?([^"'\s,]+)["']?/gi, label: 'SECRET' },
      { regex: /token["']?\s*[:=]\s*["']?([^"'\s,]+)["']?/gi, label: 'TOKEN' },
      { regex: /bearer\s+([a-zA-Z0-9\._\-]+)/gi, label: 'AUTH_HEADER' },
      { regex: /\b(?:\d[ -]*?){13,16}\b/g, label: 'PAYMENT_CARD' }, // Simple CC pattern
      { regex: /AIza[0-9A-Za-z-_]{35}/g, label: 'EXTERNAL_API_KEY_DETECTION' }
    ];

    let redacted = text;
    patterns.forEach(p => {
      redacted = redacted.replace(p.regex, (match, group1) => {
        if (group1) {
          // If there's a capture group (the actual secret), replace it
          return match.replace(group1, '[REDACTED]');
        }
        return `[REDACTED_${p.label}]`;
      });
    });

    return redacted;
  }

  /**
   * Scans text content for harmful patterns and returns a list of moderation events.
   */
  async moderateContent(
    text: string, 
    user: User, 
    targetId: string, 
    targetType: ModerationEvent['targetType'],
    projectId?: string
  ): Promise<ModerationEvent[]> {
    let allEvents: ModerationEvent[] = [];

    // Run across all registered providers
    for (const provider of this.providers) {
      const events = await provider.moderate(text, user, targetId, targetType, projectId);
      allEvents = [...allEvents, ...events];
    }

    return allEvents;
  }

  /**
   * Pipeline for validating external URLs and repositories.
   */
  async validateURL(urlStr: string, user: User): Promise<URLScanResult> {
    const findings: URLScanResult['findings'] = [];
    let currentStatus: SecurityStatus = 'pending_validation';
    let riskLevel: RiskLevel = 'Low';
    
    let url: URL;
    try {
      url = new URL(urlStr);
    } catch (e) {
      return this.createFailedURLResult(urlStr, 'Invalid URL format');
    }

    // 1. Protocol Validation
    if (this.BLOCKED_PROTOCOLS.includes(url.protocol)) {
      findings.push({
        type: 'injection',
        description: `Blocked protocol detected: ${url.protocol}`,
        severity: 'critical'
      });
      riskLevel = 'Critical';
      currentStatus = 'rejected';
    }

    // 2. SSRF & Internal Network Protection
    const hostname = url.hostname.toLowerCase();
    if (this.INTERNAL_HOSTS.some(host => hostname.includes(host))) {
      findings.push({
        type: 'ssrf',
        description: 'Internal infrastructure or loopback address detected.',
        severity: 'critical'
      });
      riskLevel = 'Critical';
      currentStatus = 'rejected';
    }

    // 3. Domain & Trust Analysis
    const isTrusted = this.TRUSTED_DOMAINS.some(domain => hostname.endsWith(domain));
    if (!isTrusted) {
      findings.push({
        type: 'malicious_repo',
        description: 'External untrusted domain. Requires manual review of repository/content.',
        severity: 'medium'
      });
      if (riskLevel === 'Low') riskLevel = 'Medium';
      if (currentStatus === 'pending_validation') currentStatus = 'flagged';
    }

    // 4. Shortened URL Detection (Simple heuristic)
    const shorteners = ['bit.ly', 'goo.gl', 't.co', 'tinyurl.com'];
    if (shorteners.includes(hostname)) {
      findings.push({
        type: 'injection',
        description: 'URL shortener detected. Target destination is obfuscated.',
        severity: 'high'
      });
      riskLevel = 'High';
      currentStatus = 'quarantined';
    }

    // 5. Final Determination
    if (findings.length === 0) {
      currentStatus = 'approved';
    } else if (currentStatus === 'pending_validation') {
      currentStatus = 'flagged';
    }

    return {
      scanId: `url_scan_${Date.now()}`,
      url: urlStr,
      timestamp: new Date().toISOString(),
      status: currentStatus,
      riskLevel,
      protocol: url.protocol,
      domain: hostname,
      isInternal: riskLevel === 'Critical' && findings.some(f => f.type === 'ssrf'),
      isShortened: riskLevel === 'High' && findings.some(f => f.description.includes('shortener')),
      redirects: [], // In real implementation, we follow redirects here
      findings
    };
  }

  private createFailedURLResult(url: string, error: string): URLScanResult {
    return {
      scanId: `err_${Date.now()}`,
      url,
      timestamp: new Date().toISOString(),
      status: 'rejected',
      riskLevel: 'Critical',
      protocol: 'unknown',
      domain: 'unknown',
      isInternal: false,
      isShortened: false,
      redirects: [],
      findings: [{ type: 'injection', description: error, severity: 'critical' }]
    };
  }
  
  /**
   * Main pipeline for validating an attachment.
   * Returns a promise that resolves when the scan is complete.
   */
  async validateAttachment(attachment: Attachment, user: User): Promise<SecurityScanResult> {
    const findings: SecurityScanResult['findings'] = [];
    const warnings: string[] = [];
    
    // 1. Initial State: Pending Scan
    let currentStatus: SecurityStatus = 'pending_scan';
    let riskLevel: SecurityScanResult['riskLevel'] = 'Low';

    // 2. Metadata Validation (Extension, MIME)
    if (!this.isValidExtension(attachment)) {
      findings.push({
        type: 'suspicious',
        description: `Potentially dangerous file extension: ${attachment.metadata?.extension}`,
        severity: 'high'
      });
      riskLevel = 'High';
    }

    if (attachment.size > this.MAX_FILE_SIZE) {
      findings.push({
        type: 'suspicious',
        description: `File size ${this.formatSize(attachment.size)} exceeds policy limit of ${this.formatSize(this.MAX_FILE_SIZE)}`,
        severity: 'medium'
      });
      if (riskLevel === 'Low') riskLevel = 'Medium';
    }

    // 3. Heuristic Content Scanning (Preparation for Real Scanners)
    // In a real implementation, we would read the file body here.
    // For now, we perform detection based on metadata or static heuristics.
    
    // Check for credential exposure
    if (attachment.name.toLowerCase().includes('secret') || attachment.name.toLowerCase().includes('key')) {
      findings.push({
        type: 'credential',
        description: 'Possible credential exposure or API key detected in filename.',
        severity: 'critical'
      });
      riskLevel = 'Critical';
      currentStatus = 'quarantined';
    }

    // Check for destructive scripts
    if (['.sh', '.bat'].includes(attachment.metadata?.extension || '')) {
      findings.push({
        type: 'destructive',
        description: 'Shell script detected. Requires manual review for destructive commands.',
        severity: 'high'
      });
      riskLevel = 'High';
      if (currentStatus !== 'quarantined') currentStatus = 'flagged';
    }

    // 4. Final Status Determination
    if (findings.length === 0) {
      currentStatus = 'approved';
    } else if (riskLevel === 'Critical') {
      currentStatus = 'quarantined';
    } else if (riskLevel === 'High') {
      currentStatus = 'flagged';
    } else {
      currentStatus = 'approved'; // Low risk warnings don't block
      warnings.push("File passed basic validation but triggered minor warnings.");
    }

    const result: SecurityScanResult = {
      scanId: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      status: currentStatus,
      riskLevel,
      findings,
      warnings
    };

    return result;
  }

  /**
   * Human approval workflow
   */
  async approveAttachment(attachment: Attachment, reviewer: User): Promise<SecurityScanResult> {
    if (!attachment.securityResult) throw new Error("No scan result found for attachment.");
    
    return {
      ...attachment.securityResult,
      status: 'approved',
      reviewerId: reviewer.id,
      reviewerName: reviewer.name,
      approvalAt: new Date().toISOString()
    };
  }

  /**
   * Human rejection workflow
   */
  async rejectAttachment(attachment: Attachment, reviewer: User): Promise<SecurityScanResult> {
    if (!attachment.securityResult) throw new Error("No scan result found for attachment.");
    
    return {
      ...attachment.securityResult,
      status: 'rejected',
      reviewerId: reviewer.id,
      reviewerName: reviewer.name,
      approvalAt: new Date().toISOString()
    };
  }

  private isValidExtension(attachment: Attachment): boolean {
    const ext = attachment.metadata?.extension?.toLowerCase();
    if (!ext) return true; // No extension? Possibly a problem, but not blocked
    
    // Archives must be inspected
    if (['.zip', '.tar', '.gz', '.7z'].includes(ext)) {
      return true; // We'll flag these Category=arch instead
    }

    // Direct executables are always suspicious unless explicitly categorized as binary
    if (['.exe', '.msi', '.bin', '.dll'].includes(ext) && attachment.category !== 'binary') {
      return false;
    }

    return true;
  }

  private formatSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Prepares an attachment for safe execution logic (Isolated Workspace)
   */
  prepareSafeExecution(attachment: Attachment) {
    if (attachment.securityStatus !== 'approved') {
      throw new Error(`Security Exception: Cannot prepare attachment ${attachment.id} for execution (Status: ${attachment.securityStatus})`);
    }
 
    return {
      sandboxId: `box_${attachment.id}`,
      readOnly: true,
      restrictedNetwork: true,
      expiry: Date.now() + (3600 * 1000) // 1hr execution window
    };
  }

  /**
   * Enforces platform-native security boundaries.
   * Prevents leakage of internal engineering metadata to public users.
   */
  enforceCloudBoundaries(data: any, user: User, env: string): any {
    const isPublicUser = user.role === 'public_user';
    const isProd = env === 'production';
    const isStaging = env === 'staging';
    const isVal = env === 'validation';

    if ((isProd || isStaging || isVal) && isPublicUser) {
      // Strips internal engineering metadata
      const { 
        _db, 
        internalMetadata, 
        engineeringLogs, 
        providerCredentials, 
        runtimeSecrets, 
        ...safeData 
      } = data;
      return safeData;
    }

    return data;
  }
}
 
export const securityService = new EDYASecurityService();
