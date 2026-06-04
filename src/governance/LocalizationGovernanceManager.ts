/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * LocalizationGovernanceManager enforces British English spelling policies across the platform
 * and prevents mixed US/UK spellings.
 */
export class LocalizationGovernanceManager {
  private static readonly UK_MAPPINGS: Record<string, string> = {
    // Authorise/Authorisation
    'authorization': 'authorisation',
    'authorizations': 'authorisations',
    'authorized': 'authorised',
    'authorize': 'authorise',
    'authorizes': 'authorises',
    'authorizing': 'authorising',
    
    // Optimise/Optimisation
    'optimization': 'optimisation',
    'optimizations': 'optimisations',
    'optimized': 'optimised',
    'optimize': 'optimise',
    'optimizes': 'optimises',
    'optimizing': 'optimising',
    
    // Synchronise/Synchronisation
    'synchronization': 'synchronisation',
    'synchronizations': 'synchronisations',
    'synchronized': 'synchronised',
    'synchronize': 'synchronise',
    'synchronizes': 'synchronises',
    'synchronising': 'synchronising',
    'synchronizing': 'synchronising',
    
    // Initialise/Initialisation
    'initialization': 'initialisation',
    'initializations': 'initialisations',
    'initialized': 'initialised',
    'initialize': 'initialise',
    'initializes': 'initialises',
    'initializing': 'initialising',

    // Organise/Organisation
    'organization': 'organisation',
    'organizations': 'organisations',
    'organized': 'organised',
    'organize': 'organise',
    'organizes': 'organises',
    'organising': 'organising',

    // Customise/Customisation
    'customization': 'customisation',
    'customizations': 'customisations',
    'customized': 'customised',
    'customize': 'customise',
    'customizes': 'customises',
    'customizing': 'customising',

    // Visualise/Visualisation
    'visualization': 'visualisation',
    'visualizations': 'visualisations',
    'visualized': 'visualised',
    'visualize': 'visualise',
    'visualizes': 'visualises',
    'visualizing': 'visualising',

    // Behaviour/Behavioural
    'behavior': 'behaviour',
    'behaviors': 'behaviours',
    'behavioral': 'behavioural',
  };

  /**
   * Translates a text block standardising US spelling conventions to British English (UK Localisation).
   */
  public static localise(text: string): string {
    if (!text) return text;
    
    let result = text;
    
    // Sort keys by length descending to make sure longer prefixes (e.g. initialization) map before shorter ones
    const sortedKeys = Object.keys(this.UK_MAPPINGS).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
      const ukVal = this.UK_MAPPINGS[key];
      
      // Handle lowercase exact match with word boundaries
      const lowerRegex = new RegExp(`\\b${key}\\b`, 'g');
      result = result.replace(lowerRegex, ukVal);

      // Handle capitalised exact match (e.g. Authorized -> Authorised)
      const capitalizedKey = key.charAt(0).toUpperCase() + key.slice(1);
      const capitalizedUkVal = ukVal.charAt(0).toUpperCase() + ukVal.slice(1);
      const capRegex = new RegExp(`\\b${capitalizedKey}\\b`, 'g');
      result = result.replace(capRegex, capitalizedUkVal);

      // Handle uppercase exact match (e.g. AUTHORIZED -> AUTHORISED)
      const upperKey = key.toUpperCase();
      const upperUkVal = ukVal.toUpperCase();
      const upperRegex = new RegExp(`\\b${upperKey}\\b`, 'g');
      result = result.replace(upperRegex, upperUkVal);
    }

    return result;
  }
}
