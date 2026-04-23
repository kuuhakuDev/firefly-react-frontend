export interface FireflyConfig {
  baseUrl: string;
  token: string;
  persist: boolean;
}

export interface AppState {
  config: FireflyConfig | null;
  isConfigured: boolean;
}

// Dummy export to ensure the module provides at least one runtime value if needed
export const CONFIG_TYPE = 'firefly_config';
