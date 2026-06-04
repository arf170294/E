import { Tool } from "../../types/tools";

export const INITIAL_TOOLS: Tool[] = [
  {
    id: 'tavily-search',
    name: 'Tavily AI Search',
    description: 'High-quality search optimised for LLMs.',
    category: 'search',
    provider: 'Tavily',
    enabled: true,
    visibility: 'public',
    authType: 'api_key',
    apiKeyEnvName: 'TAVILY_API_KEY',
    health: 'unconfigured'
  },
  {
    id: 'open-weather',
    name: 'OpenWeather',
    description: 'Real-time weather data and forecasts.',
    category: 'weather',
    provider: 'OpenWeatherMap',
    enabled: true,
    visibility: 'public',
    authType: 'api_key',
    apiKeyEnvName: 'OPENWEATHER_API_KEY',
    health: 'unconfigured'
  },
  {
    id: 'news-api',
    name: 'News API',
    description: 'Live news headlines from over 80,000 sources.',
    category: 'news',
    provider: 'NewsAPI.org',
    enabled: true,
    visibility: 'public',
    authType: 'api_key',
    apiKeyEnvName: 'NEWS_API_KEY',
    health: 'unconfigured'
  },
  {
    id: 'coingecko',
    name: 'CoinGecko',
    description: 'Cryptocurrency prices and market data.',
    category: 'crypto',
    provider: 'CoinGecko',
    enabled: true,
    visibility: 'public',
    authType: 'none',
    health: 'healthy'
  },
  {
    id: 'alphavantage',
    name: 'Alpha Vantage',
    description: 'Real-time and historical stock market data.',
    category: 'finance',
    provider: 'Alpha Vantage',
    enabled: false,
    visibility: 'admin_only',
    authType: 'api_key',
    apiKeyEnvName: 'ALPHAVANTAGE_API_KEY',
    health: 'unconfigured'
  }
];

class ToolRegistry {
  private tools: Tool[] = [...INITIAL_TOOLS];

  getTools() {
    return this.tools;
  }

  getEnabledTools() {
    return this.tools.filter(t => t.enabled);
  }

  getTool(id: string) {
    return this.tools.find(t => t.id === id);
  }

  updateTool(id: string, updates: Partial<Tool>) {
    this.tools = this.tools.map(t => t.id === id ? { ...t, ...updates } : t);
  }
}

export const toolRegistry = new ToolRegistry();
