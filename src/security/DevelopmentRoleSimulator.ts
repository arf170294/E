import { UserRole } from '../types';

export class DevelopmentRoleSimulator {
  private static instance: DevelopmentRoleSimulator;
  private isDevMode: boolean = false;
  private simulationActive: boolean = false;
  private simulatedRole: UserRole | null = null;
  private isolatedGovMode: boolean = false; // "isolated development governance mode"

  private constructor() {
    // Determine development environment
    const isDevEnv = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
    const isLocalNodeDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development';
    this.isDevMode = !!(isDevEnv || isLocalNodeDev);
    
    if (this.isDevMode) {
      const active = sessionStorage.getItem('edya_role_simulation_active') === 'true';
      const role = sessionStorage.getItem('edya_role_simulation_role') as UserRole || null;
      const govMode = sessionStorage.getItem('edya_isolated_gov_mode') === 'true';
      
      this.simulationActive = active;
      this.simulatedRole = role;
      this.isolatedGovMode = govMode;
    }
  }

  public static getInstance(): DevelopmentRoleSimulator {
    if (!DevelopmentRoleSimulator.instance) {
      DevelopmentRoleSimulator.instance = new DevelopmentRoleSimulator();
    }
    return DevelopmentRoleSimulator.instance;
  }

  /**
   * Check if simulation is permitted under current environment & authentic authority
   * Only super admins, only in local dev mode, and behind env guards.
   */
  public isSimulationAllowed(authenticRole: UserRole): boolean {
    return this.isDevMode && authenticRole === 'super_admin' && !this.isProductionRuntime();
  }

  private isProductionRuntime(): boolean {
    // Double safeguard against production runtime bypasses
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD) {
      return true;
    }
    if (typeof window !== 'undefined' && window.location && 
        (window.location.hostname.includes('ais-pre-') || 
         window.location.hostname.includes('run.app') || 
         window.location.hostname.includes('edya.ai'))) {
      return true;
    }
    return false;
  }

  /**
   * Set isolated development governance mode
   */
  public setIsolatedGovMode(active: boolean, authenticRole: UserRole): void {
    if (!this.isSimulationAllowed(authenticRole)) {
      throw new Error("Action strictly rejected: Simulation/Governance mode is restricted to Local Super Admins.");
    }
    this.isolatedGovMode = active;
    if (this.isDevMode) {
      sessionStorage.setItem('edya_isolated_gov_mode', String(active));
    }
  }

  public isIsolatedGovMode(): boolean {
    return this.isolatedGovMode && !this.isProductionRuntime();
  }

  /**
   * Start simulating a role
   */
  public startSimulation(role: UserRole, authenticRole: UserRole): void {
    if (!this.isSimulationAllowed(authenticRole)) {
      throw new Error("Security Violation: Only Super Admins can engage role simulation.");
    }
    if (!this.isolatedGovMode) {
      throw new Error("Simulation Rejected: isolated development governance mode must be activated first.");
    }
    
    this.simulationActive = true;
    this.simulatedRole = role;
    
    if (this.isDevMode) {
      sessionStorage.setItem('edya_role_simulation_active', 'true');
      sessionStorage.setItem('edya_role_simulation_role', role);
    }
  }

  /**
   * Stop simulating and resume true authority
   */
  public stopSimulation(): void {
    this.simulationActive = false;
    this.simulatedRole = null;
    if (this.isDevMode) {
      sessionStorage.removeItem('edya_role_simulation_active');
      sessionStorage.removeItem('edya_role_simulation_role');
    }
  }

  public isSimulationActive(): boolean {
    return this.simulationActive && this.isDevMode && !this.isProductionRuntime() && this.isolatedGovMode;
  }

  public getSimulatedRole(): UserRole | null {
    if (this.isSimulationActive()) {
      return this.simulatedRole;
    }
    return null;
  }
}
