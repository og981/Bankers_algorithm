import {
  SavedConfigurationRecord,
  SimulationHistoryRecord,
  SystemConfig,
} from '../algorithms/simulationTypes';

export type ThemeMode = 'dark' | 'light';

const KEYS = {
  THEME: 'bankers_theme_v1',
  ACTIVE_CONFIG: 'bankers_active_config_v1',
  SAVED_CONFIGS: 'bankers_saved_configs_v1',
  HISTORY: 'bankers_sim_history_v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function loadTheme(): ThemeMode {
  try {
    const val = window.localStorage.getItem(KEYS.THEME);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadActiveConfig(): SystemConfig | null {
  return safeReadJson<SystemConfig | null>(KEYS.ACTIVE_CONFIG, null);
}

export function saveActiveConfig(config: SystemConfig): void {
  safeWriteJson(KEYS.ACTIVE_CONFIG, config);
}

export function loadSavedConfigs(): SavedConfigurationRecord[] {
  return safeReadJson<SavedConfigurationRecord[]>(KEYS.SAVED_CONFIGS, []);
}

export function saveSavedConfigs(configs: SavedConfigurationRecord[]): void {
  safeWriteJson(KEYS.SAVED_CONFIGS, configs);
}

export function loadSimulationHistory(): SimulationHistoryRecord[] {
  return safeReadJson<SimulationHistoryRecord[]>(KEYS.HISTORY, []);
}

export function saveSimulationHistory(records: SimulationHistoryRecord[]): void {
  safeWriteJson(KEYS.HISTORY, records);
}

