export interface ProxyConfig {
  server: string;
  username?: string;
  password?: string;
}

export interface SearchOptions {
  limit?: number;
  timeout?: number;
  stateFile?: string;
  noSaveState?: boolean;
  locale?: string;
  debug?: boolean;
  proxy?: ProxyConfig;
}

export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
}

export interface MultiSearchResponse {
  searches: SearchResponse[];
}
