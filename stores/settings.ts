import { create } from 'zustand';
import {
  getApiKey,
  setApiKey as saveApiKey,
  getSelectedModel,
  setSelectedModel as saveSelectedModel,
  getLastLanguage,
  setLastLanguage as saveLastLanguage,
} from '@/lib/storage';
import type { OpenRouterModel } from '@/types';

interface SettingsState {
  // State
  apiKey: string;
  selectedModel: string;
  lastLanguage: string;
  availableModels: OpenRouterModel[];
  isLoading: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  setApiKey: (apiKey: string) => Promise<void>;
  setSelectedModel: (model: string) => Promise<void>;
  setLastLanguage: (language: string) => Promise<void>;
  setAvailableModels: (models: OpenRouterModel[]) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  // Initial state
  apiKey: '',
  selectedModel: 'anthropic/claude-3-5-haiku',
  lastLanguage: 'en',
  availableModels: [],
  isLoading: true,
  error: null,

  // Initialize from storage
  initialize: async () => {
    try {
      set({ isLoading: true, error: null });
      const [apiKey, selectedModel, lastLanguage] = await Promise.all([
        getApiKey(),
        getSelectedModel(),
        getLastLanguage(),
      ]);
      set({
        apiKey,
        selectedModel,
        lastLanguage,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: 'Failed to load settings',
        isLoading: false,
      });
    }
  },

  // Set API key
  setApiKey: async (apiKey: string) => {
    await saveApiKey(apiKey);
    set({ apiKey, error: null });
  },

  // Set selected model
  setSelectedModel: async (model: string) => {
    await saveSelectedModel(model);
    set({ selectedModel: model });
  },

  // Set last language
  setLastLanguage: async (language: string) => {
    await saveLastLanguage(language);
    set({ lastLanguage: language });
  },

  // Set available models (fetched from OpenRouter)
  setAvailableModels: (models: OpenRouterModel[]) => {
    set({ availableModels: models });
  },

  // Set error
  setError: (error: string | null) => {
    set({ error });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));
