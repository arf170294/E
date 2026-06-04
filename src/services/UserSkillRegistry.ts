/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserSkillActivation {
  skillId: string;
  userId: string;
  activationStatus: 'active' | 'inactive';
  activationDate: number | null;
  deactivationDate: number | null;
  lastUsedAt: number | null;
  
  // Future architecture support placeholders:
  isFavouriteFuture?: boolean;
  recentlyUsedCountFuture?: number;
  recommendationScoreFuture?: number;
}

export class UserSkillRegistry {
  private static instance: UserSkillRegistry;
  private activations: Record<string, UserSkillActivation> = {}; // key is `${userId}_${skillId}`
  private changeListeners: (() => void)[] = [];

  private constructor() {
    this.loadState();
  }

  public static getInstance(): UserSkillRegistry {
    if (!UserSkillRegistry.instance) {
      UserSkillRegistry.instance = new UserSkillRegistry();
    }
    return UserSkillRegistry.instance;
  }

  private loadState() {
    try {
      const stored = localStorage.getItem('edya_user_skill_activations');
      if (stored) {
        this.activations = JSON.parse(stored);
      } else {
        this.activations = {};
      }
    } catch (e) {
      console.error('Error loading UserSkillRegistry state:', e);
      this.activations = {};
    }
  }

  private saveState() {
    try {
      localStorage.setItem('edya_user_skill_activations', JSON.stringify(this.activations));
    } catch (e) {
      console.error('Error saving UserSkillRegistry state:', e);
    }
    this.notify();
  }

  public onChange(listener: () => void) {
    this.changeListeners.push(listener);
    return () => {
      this.changeListeners = this.changeListeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.changeListeners.forEach(listener => listener());
  }

  private getKey(userId: string, skillId: string): string {
    return `${userId}_${skillId}`;
  }

  public getActivationsForUser(userId: string): UserSkillActivation[] {
    return Object.values(this.activations).filter(act => act.userId === userId);
  }

  public isSkillActive(userId: string, skillId: string): boolean {
    const key = this.getKey(userId, skillId);
    const act = this.activations[key];
    return act?.activationStatus === 'active';
  }

  public activateSkill(userId: string, skillId: string): UserSkillActivation {
    const key = this.getKey(userId, skillId);
    const existing = this.activations[key];
    
    const record: UserSkillActivation = {
      skillId,
      userId,
      activationStatus: 'active',
      activationDate: Date.now(),
      deactivationDate: existing?.deactivationDate || null,
      lastUsedAt: existing?.lastUsedAt || null,
      isFavouriteFuture: existing?.isFavouriteFuture || false,
      recentlyUsedCountFuture: existing?.recentlyUsedCountFuture || 0,
      recommendationScoreFuture: existing?.recommendationScoreFuture || 0,
    };

    this.activations[key] = record;
    this.saveState();
    return record;
  }

  public deactivateSkill(userId: string, skillId: string): UserSkillActivation {
    const key = this.getKey(userId, skillId);
    const existing = this.activations[key];

    const record: UserSkillActivation = {
      skillId,
      userId,
      activationStatus: 'inactive',
      activationDate: existing?.activationDate || null,
      deactivationDate: Date.now(),
      lastUsedAt: existing?.lastUsedAt || null,
      isFavouriteFuture: existing?.isFavouriteFuture || false,
      recentlyUsedCountFuture: existing?.recentlyUsedCountFuture || 0,
      recommendationScoreFuture: existing?.recommendationScoreFuture || 0,
    };

    this.activations[key] = record;
    this.saveState();
    return record;
  }

  public recordLastUsed(userId: string, skillId: string): void {
    const key = this.getKey(userId, skillId);
    if (this.activations[key]) {
      this.activations[key].lastUsedAt = Date.now();
      
      // Future Support Recently Used preparation:
      if (this.activations[key].recentlyUsedCountFuture !== undefined) {
        this.activations[key].recentlyUsedCountFuture!++;
      } else {
        this.activations[key].recentlyUsedCountFuture = 1;
      }
      
      this.saveState();
    }
  }

  // Future Support Preparation: Toggle Favourite
  public toggleFavouriteFuture(userId: string, skillId: string, isFavourite: boolean): void {
    const key = this.getKey(userId, skillId);
    if (!this.activations[key]) {
      this.activations[key] = {
        skillId,
        userId,
        activationStatus: 'inactive',
        activationDate: null,
        deactivationDate: null,
        lastUsedAt: null,
        isFavouriteFuture: isFavourite,
      };
    } else {
      this.activations[key].isFavouriteFuture = isFavourite;
    }
    this.saveState();
  }

  // Future Support Preparation: Recommendation Score Update
  public updateRecommendationScoreFuture(userId: string, skillId: string, score: number): void {
    const key = this.getKey(userId, skillId);
    if (!this.activations[key]) {
      this.activations[key] = {
        skillId,
        userId,
        activationStatus: 'inactive',
        activationDate: null,
        deactivationDate: null,
        lastUsedAt: null,
        recommendationScoreFuture: score,
      };
    } else {
      this.activations[key].recommendationScoreFuture = score;
    }
    this.saveState();
  }
}
