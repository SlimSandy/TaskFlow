import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '@/constants';

interface Settings {
  anthropicApiKey: string;
}

const DEFAULT_SETTINGS: Settings = {
  anthropicApiKey: '',
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<Settings>(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
  );

  const getApiKey = useCallback(() => settings.anthropicApiKey, [settings]);

  const setApiKey = useCallback(
    (key: string) => {
      setSettings((prev) => ({ ...prev, anthropicApiKey: key }));
    },
    [setSettings],
  );

  const hasApiKey = useCallback(
    () => settings.anthropicApiKey.trim().length > 0,
    [settings],
  );

  const clearApiKey = useCallback(() => {
    setSettings((prev) => ({ ...prev, anthropicApiKey: '' }));
  }, [setSettings]);

  return {
    settings,
    getApiKey,
    setApiKey,
    hasApiKey,
    clearApiKey,
  };
}
