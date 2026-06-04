export interface ProviderProfile {
  providerId: string;
  providerName: string;
  envKey: string;
  endpoint: string;
  authMethod: 'Bearer' | 'QueryParam' | 'Header' | 'Custom';
  authHeaderName?: string;
  authParamName?: string;
  validationEndpoint: string;
  modelDiscoveryEndpoint?: string;
  category: string;
  defaultModels?: string[];
  capabilities?: string[];
  fallbackRoute?: string;
}

// Default static fallback definitions for client/server dual use
export const STATIC_PROVIDER_PROFILES: ProviderProfile[] = [
  {
    providerId: "openai-cloud",
    providerName: "OpenAI Enterprise (GPT-4o)",
    envKey: "OPENAI_API_KEY",
    endpoint: "https://api.openai.com",
    authMethod: "Bearer",
    validationEndpoint: "https://api.openai.com/v1/models",
    modelDiscoveryEndpoint: "https://api.openai.com/v1/models",
    category: "AI Providers",
    defaultModels: ["gpt-4o", "gpt-4o-mini", "o1-mini"],
    capabilities: ["text-generation", "vision", "multimodal", "low-latency-inference"],
    fallbackRoute: "NVIDIA NIM Gateway"
  },
  {
    providerId: "nvidia-nim",
    providerName: "NVIDIA NIM (Primary cloud)",
    envKey: "NVIDIA_API_KEY",
    endpoint: "https://integrate.api.nvidia.com",
    authMethod: "Bearer",
    validationEndpoint: "https://integrate.api.nvidia.com/v1/models",
    modelDiscoveryEndpoint: "https://integrate.api.nvidia.com/v1/models",
    category: "AI Providers",
    defaultModels: [
      "meta/llama-3.1-70b-instruct",
      "meta/llama-3.1-8b-instruct",
      "mistralai/mistral-large-2-instruct",
      "qwen/qwen2.5-72b-instruct",
      "deepseek-ai/deepseek-v3",
      "custom-local/gemma-2-27b-it"
    ],
    capabilities: ["text-generation", "coding", "reasoning", "low-latency-inference"],
    fallbackRoute: "local ollama sandboxes (Ollama Orchestrator)"
  },
  {
    providerId: "anthropic-cloud",
    providerName: "Anthropic Claude (Primary)",
    envKey: "ANTHROPIC_API_KEY",
    endpoint: "https://api.anthropic.com",
    authMethod: "Header",
    authHeaderName: "x-api-key",
    validationEndpoint: "https://api.anthropic.com/v1/models",
    modelDiscoveryEndpoint: "https://api.anthropic.com/v1/models",
    category: "AI Providers",
    defaultModels: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest", "claude-3-opus-latest"],
    capabilities: ["text-generation", "reasoning", "coding"],
    fallbackRoute: "NVIDIA NIM Gateway"
  },
  {
    providerId: "groq-cloud",
    providerName: "Groq Cloud Enterprise",
    envKey: "GROQ_API_KEY",
    endpoint: "https://api.groq.com",
    authMethod: "Bearer",
    validationEndpoint: "https://api.groq.com/openai/v1/models",
    modelDiscoveryEndpoint: "https://api.groq.com/openai/v1/models",
    category: "AI Providers",
    defaultModels: ["llama-3.1-8b-instant", "llama3-70b-8192", "mixtral-8x7b-32768"],
    capabilities: ["text-generation", "coding", "low-latency-inference"],
    fallbackRoute: "NVIDIA NIM Gateway / Local sandboxes"
  },
  {
    "providerId": "tavily-search",
    "providerName": "Tavily Search API Engine",
    "envKey": "TAVILY_API_KEY",
    "endpoint": "https://api.tavily.com",
    "authMethod": "Custom",
    "validationEndpoint": "https://api.tavily.com/search",
    "modelDiscoveryEndpoint": "",
    "category": "AI Providers",
    "defaultModels": ["tavily-search-model-v1"],
    "capabilities": ["web-search", "re-ranking", "agentic-tooling"],
    "fallbackRoute": "offline loopback simulation"
  },
  {
    "providerId": "supabase-database",
    "providerName": "Supabase Core Database",
    "envKey": "SUPABASE_SERVICE_KEY",
    "endpoint": "https://supabase",
    "authMethod": "Header",
    "authHeaderName": "apikey",
    "validationEndpoint": "{SUPABASE_URL}/rest/v1/",
    "modelDiscoveryEndpoint": "",
    "category": "AI Providers",
    "defaultModels": ["supabase-rest-v1"],
    "capabilities": ["data-persistence", "realtime-sync"],
    "fallbackRoute": "offline memory database"
  },
  {
    "providerId": "cerebras-cloud",
    "providerName": "Cerebras Inference Cloud",
    "envKey": "CEREBRAS_API_KEY",
    "endpoint": "https://api.cerebras.ai",
    "authMethod": "Bearer",
    "validationEndpoint": "https://api.cerebras.ai/v1/models",
    "modelDiscoveryEndpoint": "https://api.cerebras.ai/v1/models",
    "category": "AI Providers",
    "defaultModels": ["llama-3.3-70b-instruct", "llama-3.1-8b-instruct", "llama-3.1-70b-instruct"],
    "capabilities": ["text-generation", "coding", "reasoning", "low-latency-inference"],
    "fallbackRoute": "NVIDIA NIM Gateway"
  },
  {
    "providerId": "ollama-local",
    "providerName": "Ollama Self-Hosted (Fallback)",
    "envKey": "OLLAMA_API_KEY",
    "endpoint": "http://localhost:11434",
    "authMethod": "Bearer",
    "validationEndpoint": "http://localhost:11434/api/tags",
    "modelDiscoveryEndpoint": "http://localhost:11434/api/tags",
    "category": "AI Providers",
    "defaultModels": ["llama3", "mistral", "gemma"],
    "capabilities": ["text-generation", "coding", "local-offline-support"],
    "fallbackRoute": "NVIDIA NIM Gateway / Local sandboxes"
  },
  {
    "providerId": "vllm-enterprise",
    "providerName": "vLLM Unified Worker Console",
    "envKey": "VLLM_API_KEY",
    "endpoint": "http://cluster-gpu-vllm.internal.edya:8000",
    "authMethod": "Bearer",
    "validationEndpoint": "http://cluster-gpu-vllm.internal.edya:8000/v1/models",
    "modelDiscoveryEndpoint": "http://cluster-gpu-vllm.internal.edya:8000/v1/models",
    "category": "AI Providers",
    "defaultModels": ["meta/llama-3.1-70b-instruct", "qwen/qwen2.5-72b-instruct"],
    "capabilities": ["text-generation", "coding", "reasoning", "low-latency-inference"],
    "fallbackRoute": "NVIDIA NIM Gateway"
  },
  {
    "providerId": "llama-cpp",
    "providerName": "llama.cpp Web Server",
    "envKey": "LLAMA_CPP_API_KEY",
    "endpoint": "http://localhost:8080",
    "authMethod": "Bearer",
    "validationEndpoint": "http://localhost:8080/v1/models",
    "modelDiscoveryEndpoint": "http://localhost:8080/v1/models",
    "category": "AI Providers",
    "defaultModels": ["qwen-2.5-7b"],
    "capabilities": ["text-generation", "local-offline-support"],
    "fallbackRoute": "Ollama Self-Hosted (Fallback)"
  },
  {
    "providerId": "huggingface-hub",
    "providerName": "Hugging Face Hub (Model Hub)",
    "envKey": "HF_TOKEN",
    "endpoint": "https://api-inference.huggingface.co",
    "authMethod": "Bearer",
    "validationEndpoint": "https://api-inference.huggingface.co/v1/models",
    "modelDiscoveryEndpoint": "https://api-inference.huggingface.co/v1/models",
    "category": "AI Providers",
    "defaultModels": ["meta-llama/Llama-3-8B-Instruct"],
    "capabilities": ["text-generation", "speech-to-text", "vision-understanding", "image-generation"],
    "fallbackRoute": "Groq Cloud Enterprise"
  }
];

export function getProfileForSecret(envKey: string, profiles: ProviderProfile[] = STATIC_PROVIDER_PROFILES): ProviderProfile | undefined {
  const normKey = envKey.trim().toUpperCase();
  
  // Try exact match on envKey
  let matched = profiles.find(p => p.envKey === normKey);
  if (matched) return matched;
  
  // Try custom key names, e.g. MY_OPENAI_API_KEY -> match if it ends/includes key pattern
  matched = profiles.find(p => normKey.endsWith(p.envKey) || normKey.includes(p.envKey));
  if (matched) return matched;
  
  // Fallbacks based on typical naming tokens
  if (normKey.includes("OPENAI")) return profiles.find(p => p.providerId === "openai-cloud");
  if (normKey.includes("NVIDIA")) return profiles.find(p => p.providerId === "nvidia-nim");
  if (normKey.includes("ANTHROPIC")) return profiles.find(p => p.providerId === "anthropic-cloud");
  if (normKey.includes("GROQ")) return profiles.find(p => p.providerId === "groq-cloud");
  if (normKey.includes("TAVILY")) return profiles.find(p => p.providerId === "tavily-search");
  if (normKey.includes("SUPABASE")) return profiles.find(p => p.providerId === "supabase-database");
  if (normKey.includes("CEREBRAS")) return profiles.find(p => p.providerId === "cerebras-cloud");
  if (normKey.includes("OLLAMA")) return profiles.find(p => p.providerId === "ollama-local");
  if (normKey.includes("VLLM")) return profiles.find(p => p.providerId === "vllm-enterprise");
  if (normKey.includes("LLAMA_CPP") || normKey.includes("LLAMACPP")) return profiles.find(p => p.providerId === "llama-cpp");
  if (normKey.includes("HF_") || normKey.includes("HUGGINGFACE") || normKey.includes("HUGGING_FACE")) return profiles.find(p => p.providerId === "huggingface-hub");
  
  return undefined;
}
