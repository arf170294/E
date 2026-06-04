import { ProviderProfile, getProfileForSecret, STATIC_PROVIDER_PROFILES } from './providerProfiles';
import fs from 'fs';
import path from 'path';

const PROFILES_FILE = path.join(process.cwd(), 'src', 'services', 'infrastructure', 'provider_profiles.json');

// Memory cache for profiles loaded from disk on backend startup
let loadedProfiles: ProviderProfile[] = [];

export function getProfilesFromRegistry(): ProviderProfile[] {
  if (loadedProfiles.length > 0) {
    return loadedProfiles;
  }
  try {
    if (fs.existsSync(PROFILES_FILE)) {
      const raw = fs.readFileSync(PROFILES_FILE, 'utf8');
      loadedProfiles = JSON.parse(raw);
      return loadedProfiles;
    }
  } catch (e) {
    console.error('[providerValidationFramework] Error loading profiles from JSON registry:', e);
  }
  return STATIC_PROVIDER_PROFILES;
}

export interface ValidationFrameworkResult {
  status: 'Validation Pending' | 'Credential Registered' | 'Runtime Active' | 'Authentication Failed' | 'Connection Failed' | 'Rate Limited' | 'Provider Unavailable';
  latency: number;
  authState: string;
  discoveredModels: string[];
}

export async function validateProviderCredential(envKey: string, value: string): Promise<ValidationFrameworkResult> {
  const startTime = Date.now();
  const profiles = getProfilesFromRegistry();
  const profile = getProfileForSecret(envKey, profiles);

  if (!profile) {
    // Unknown or non-AI provider key format
    return {
      status: 'Credential Registered',
      latency: 0,
      authState: 'Registered',
      discoveredModels: []
    };
  }

  const withTimeout = (promise: Promise<any>, ms = 5000) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms))
    ]);
  };

  const getStatusResult = (statusCode: number): 'Runtime Active' | 'Authentication Failed' | 'Rate Limited' | 'Provider Unavailable' | 'Connection Failed' => {
    if (statusCode === 200 || statusCode === 201) return "Runtime Active";
    if (statusCode === 401 || statusCode === 403) return "Authentication Failed";
    if (statusCode === 429) return "Rate Limited";
    if (statusCode >= 500) return "Provider Unavailable";
    return "Connection Failed";
  };

  try {
    let headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    let url = profile.validationEndpoint;

    // Resolve specific templating variables like SUPABASE_URL
    if (url.includes('{SUPABASE_URL}')) {
      const sUrl = process.env.SUPABASE_URL || '';
      url = url.replace('{SUPABASE_URL}', sUrl);
    }

    // Embed auth values
    if (profile.authMethod === 'Bearer') {
      headers['Authorisation'] = `Bearer ${value}`;
    } else if (profile.authMethod === 'Header') {
      const headerName = profile.authHeaderName || 'Authorization';
      headers[headerName] = value;
    } else if (profile.authMethod === 'QueryParam') {
      const paramName = profile.authParamName || 'key';
      url = url.replace(`{${paramName}}`, encodeURIComponent(value));
    }

    const fetchMethod = globalThis.fetch;
    let res: Response;

    // Custom fetch configurations for Tavily Search or different providers
    if (profile.providerId === 'tavily-search') {
      res = await withTimeout(fetchMethod(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ api_key: value, query: "ping" })
      }));
    } else {
      res = await withTimeout(fetchMethod(url, {
        method: "GET",
        headers
      }));
    }

    const duration = Date.now() - startTime;
    const finalStatus = getStatusResult(res.status);

    // Dynamic model discovery endpoint retrieval
    let models = profile.defaultModels || [];
    if (finalStatus === 'Runtime Active' && profile.modelDiscoveryEndpoint) {
      try {
        let discUrl = profile.modelDiscoveryEndpoint;
        if (discUrl.includes('{SUPABASE_URL}')) {
          discUrl = discUrl.replace('{SUPABASE_URL}', process.env.SUPABASE_URL || '');
        }
        if (profile.authMethod === 'QueryParam') {
          const paramName = profile.authParamName || 'key';
          discUrl = discUrl.replace(`{${paramName}}`, encodeURIComponent(value));
        }

        const modelsRes = await withTimeout(fetchMethod(discUrl, { headers }));
        if (modelsRes.ok) {
          const body = await modelsRes.json();
          if (body && Array.isArray(body.data)) {
            models = body.data.map((item: any) => item.id || item.name || item);
          } else if (body && Array.isArray(body.models)) {
            models = body.models.map((item: any) => item.name || item.id || item);
          }
        }
      } catch (discoveryErr) {
        console.warn(`[Agnostic Discovery Error for ${envKey}]:`, discoveryErr);
      }
    }

    return {
      status: finalStatus,
      latency: duration,
      authState: finalStatus === 'Runtime Active' ? 'Connected' : 'Unauthorized',
      discoveredModels: models
    };

  } catch (err: any) {
    console.warn(`[Agnostic handshake error for ${envKey}]:`, err.message);
    const duration = Date.now() - startTime;
    const isTimeout = err.message === 'Timeout';
    return {
      status: isTimeout ? 'Connection Failed' : 'Provider Unavailable',
      latency: duration,
      authState: isTimeout ? 'Timeout' : 'Refused',
      discoveredModels: []
    };
  }
}
