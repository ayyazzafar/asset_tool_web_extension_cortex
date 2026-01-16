import type { Settings } from '@/types';

const STORAGE_KEYS = {
  API_KEY: 'cortex_api_key',
  SELECTED_MODEL: 'cortex_selected_model',
  LAST_LANGUAGE: 'cortex_last_language',
} as const;

const DEFAULT_MODEL = 'anthropic/claude-3-5-haiku';
const DEFAULT_LANGUAGE = 'en';

/**
 * Get API key from Chrome storage
 */
export async function getApiKey(): Promise<string> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.API_KEY);
  return (result[STORAGE_KEYS.API_KEY] as string) || '';
}

/**
 * Set API key in Chrome storage
 */
export async function setApiKey(apiKey: string): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.API_KEY]: apiKey });
}

/**
 * Get selected model from Chrome storage
 */
export async function getSelectedModel(): Promise<string> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.SELECTED_MODEL);
  return (result[STORAGE_KEYS.SELECTED_MODEL] as string) || DEFAULT_MODEL;
}

/**
 * Set selected model in Chrome storage
 */
export async function setSelectedModel(model: string): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.SELECTED_MODEL]: model });
}

/**
 * Get last used language for translation
 */
export async function getLastLanguage(): Promise<string> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.LAST_LANGUAGE);
  return (result[STORAGE_KEYS.LAST_LANGUAGE] as string) || DEFAULT_LANGUAGE;
}

/**
 * Set last used language for translation
 */
export async function setLastLanguage(language: string): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.LAST_LANGUAGE]: language });
}

/**
 * Get all settings at once
 */
export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.API_KEY,
    STORAGE_KEYS.SELECTED_MODEL,
    STORAGE_KEYS.LAST_LANGUAGE,
  ]);

  return {
    apiKey: (result[STORAGE_KEYS.API_KEY] as string) || '',
    selectedModel: (result[STORAGE_KEYS.SELECTED_MODEL] as string) || DEFAULT_MODEL,
    lastLanguage: (result[STORAGE_KEYS.LAST_LANGUAGE] as string) || DEFAULT_LANGUAGE,
  };
}

/**
 * Set all settings at once
 */
export async function setSettings(settings: Partial<Settings>): Promise<void> {
  const updates: Record<string, string> = {};

  if (settings.apiKey !== undefined) {
    updates[STORAGE_KEYS.API_KEY] = settings.apiKey;
  }
  if (settings.selectedModel !== undefined) {
    updates[STORAGE_KEYS.SELECTED_MODEL] = settings.selectedModel;
  }
  if (settings.lastLanguage !== undefined) {
    updates[STORAGE_KEYS.LAST_LANGUAGE] = settings.lastLanguage;
  }

  await chrome.storage.local.set(updates);
}

/**
 * Clear all Cortex settings
 */
export async function clearSettings(): Promise<void> {
  await chrome.storage.local.remove([
    STORAGE_KEYS.API_KEY,
    STORAGE_KEYS.SELECTED_MODEL,
    STORAGE_KEYS.LAST_LANGUAGE,
  ]);
}
