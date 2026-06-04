import { UserRole } from '../types';

export interface DomainValidationConfig {
  protectedDomains: string[];
  systemRoles: UserRole[];
}

/**
 * EDYA Domain Validation Service
 * Maintains clean separation between internal organisational infrastructure and public user integrations.
 */
export class EDYADomainValidationService {
  private config: DomainValidationConfig = {
    protectedDomains: ['edya.ai', 'wozeq.com'],
    systemRoles: ['super_admin', 'admin', 'developer', 'reviewer']
  };

  /**
   * Retrieves currently protected organisation domains.
   */
  getProtectedDomains(): string[] {
    return [...this.config.protectedDomains];
  }

  /**
   * Check if a domain is reserved/protected.
   */
  isDomainProtected(domain: string): boolean {
    const cleanDomain = domain.trim().toLowerCase();
    return this.config.protectedDomains.some(pDom => 
      cleanDomain === pDom || cleanDomain.endsWith('.' + pDom)
    );
  }

  /**
   * Extracts the domain part from a string or email.
   */
  extractDomain(emailOrDomain: string): string {
    const cleanInput = emailOrDomain.trim().toLowerCase();
    if (cleanInput.includes('@')) {
      return cleanInput.split('@')[1];
    }
    return cleanInput;
  }

  /**
   * Validates if a user role is permitted to link/connect/authenticate an integration
   * under a given email address.
   */
  validateConnectionDomain(role: UserRole, email: string): { isValid: boolean; error?: string } {
    if (!email) {
      return { isValid: false, error: 'Email address is required for accountability and systems verification.' };
    }

    const domain = this.extractDomain(email);
    if (this.isDomainProtected(domain)) {
      const isSystemRole = this.config.systemRoles.includes(role);
      if (!isSystemRole) {
        return {
          isValid: false,
          error: 'This organisation domain is reserved for internal EDYA systems.'
        };
      }
    }

    return { isValid: true };
  }
}

export const domainValidationService = new EDYADomainValidationService();
