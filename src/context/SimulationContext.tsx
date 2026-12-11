import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cloneSystemConfig } from '../algorithms/matrixValidation';
import {
  SavedConfigurationRecord,
  SimulationHistoryRecord,
  SystemConfig,
} from '../algorithms/simulationTypes';
import { createBlankConfig } from '../data/presets';
import {
  loadActiveConfig,
  loadSavedConfigs,
  loadSimulationHistory,
  loadTheme,
  saveActiveConfig,
  saveSavedConfigs,
  saveSimulationHistory,
  saveTheme,
  ThemeMode,
} from '../utils/storage';

export interface PendingRequestPreset {
  processIndex: number;
  request: number[];
}

interface SimulationContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  activeConfig: SystemConfig;
  setActiveConfig: (config: SystemConfig) => void;
  isConfiguredByUser: boolean;
  markConfiguredByUser: () => void;
  savedConfigs: SavedConfigurationRecord[];
  saveConfiguration: (name: string, config: SystemConfig) => SavedConfigurationRecord;
  renameSavedConfiguration: (id: string, newName: string) => void;
  deleteSavedConfiguration: (id: string) => void;
  history: SimulationHistoryRecord[];
  addHistoryRecord: (record: Omit<SimulationHistoryRecord, 'id' | 'timestamp'>) => void;
  deleteHistoryRecord: (id: string) => void;
  clearHistory: () => void;
  pendingRequestPreset: PendingRequestPreset | null;
  setPendingRequestPreset: (preset: PendingRequestPreset | null) => void;
}

const SimulationContext = createContext<SimulationContextValue | undefined>(undefined);

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeConfig, setActiveConfigState] = useState<SystemConfig>(() => {
    const stored = loadActiveConfig();
    return stored ?? createBlankConfig(3, 3);
  });
  const [isConfiguredByUser, setIsConfiguredByUser] = useState<boolean>(() => {
    return loadActiveConfig() !== null;
  });
  const [savedConfigs, setSavedConfigs] = useState<SavedConfigurationRecord[]>(() =>
    loadSavedConfigs()
  );
  const [history, setHistory] = useState<SimulationHistoryRecord[]>(() =>
    loadSimulationHistory()
  );
  const [pendingRequestPreset, setPendingRequestPreset] =
    useState<PendingRequestPreset | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setActiveConfig = useCallback((config: SystemConfig) => {
    const cloned = cloneSystemConfig(config);
    setActiveConfigState(cloned);
    setIsConfiguredByUser(true);
    saveActiveConfig(cloned);
  }, []);

  const markConfiguredByUser = useCallback(() => {
    setIsConfiguredByUser(true);
  }, []);

  const saveConfiguration = useCallback(
    (name: string, config: SystemConfig): SavedConfigurationRecord => {
      const record: SavedConfigurationRecord = {
        id: generateId('cfg'),
        name: name.trim() || config.name || 'Saved Configuration',
        updatedAt: new Date().toISOString(),
        config: cloneSystemConfig({ ...config, name: name.trim() || config.name }),
      };
      setSavedConfigs((prev) => {
        const next = [record, ...prev];
        saveSavedConfigs(next);
        return next;
      });
      return record;
    },
    []
  );

  const renameSavedConfiguration = useCallback((id: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSavedConfigs((prev) => {
      const next = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              name: trimmed,
              updatedAt: new Date().toISOString(),
              config: { ...item.config, name: trimmed },
            }
          : item
      );
      saveSavedConfigs(next);
      return next;
    });
  }, []);

  const deleteSavedConfiguration = useCallback((id: string) => {
    setSavedConfigs((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSavedConfigs(next);
      return next;
    });
  }, []);

  const addHistoryRecord = useCallback(
    (record: Omit<SimulationHistoryRecord, 'id' | 'timestamp'>) => {
      const fullRecord: SimulationHistoryRecord = {
        ...record,
        id: generateId('sim'),
        timestamp: new Date().toISOString(),
        config: cloneSystemConfig(record.config),
      };
      setHistory((prev) => {
        const next = [fullRecord, ...prev].slice(0, 100);
        saveSimulationHistory(next);
        return next;
      });
    },
    []
  );

  const deleteHistoryRecord = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSimulationHistory(next);
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveSimulationHistory([]);
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        theme,
        toggleTheme,
        activeConfig,
        setActiveConfig,
        isConfiguredByUser,
        markConfiguredByUser,
        savedConfigs,
        saveConfiguration,
        renameSavedConfiguration,
        deleteSavedConfiguration,
        history,
        addHistoryRecord,
        deleteHistoryRecord,
        clearHistory,
        pendingRequestPreset,
        setPendingRequestPreset,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return ctx;
}

