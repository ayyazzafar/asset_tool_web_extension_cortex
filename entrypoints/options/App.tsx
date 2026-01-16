import { useEffect, useState, useMemo } from 'react';
import {
  Sparkles,
  Key,
  Bot,
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  Trash2,
  Search,
  ChevronDown,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settings';
import { getAllConversations, saveConversations } from '@/stores/chat';
import { useTheme } from '@/hooks/useTheme';
import { validateApiKey, fetchModels } from '@/lib/openrouter';
import type { OpenRouterModel, Conversation } from '@/types';

export function App() {
  const { isDark } = useTheme();
  const {
    apiKey,
    selectedModel,
    setApiKey,
    setSelectedModel,
    setAvailableModels,
    availableModels,
    initialize,
  } = useSettingsStore();

  const [inputApiKey, setInputApiKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isClearingHistory, setIsClearingHistory] = useState(false);

  // Model selector state
  const [modelSearch, setModelSearch] = useState('');
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  // Filter models based on search
  const filteredModels = useMemo(() => {
    if (!modelSearch.trim()) return availableModels;
    const search = modelSearch.toLowerCase();
    return availableModels.filter(
      (model) =>
        model.name.toLowerCase().includes(search) ||
        model.id.toLowerCase().includes(search)
    );
  }, [availableModels, modelSearch]);

  // Get currently selected model info
  const selectedModelInfo = useMemo(
    () => availableModels.find((m) => m.id === selectedModel),
    [availableModels, selectedModel]
  );

  // Initialize on mount
  useEffect(() => {
    initialize().then(() => {
      getAllConversations().then(setConversations);
    });
  }, [initialize]);

  // Set input when apiKey loads
  useEffect(() => {
    if (apiKey) {
      setInputApiKey(apiKey);
      setIsValid(true);
    }
  }, [apiKey]);

  // Load models when API key is valid
  useEffect(() => {
    if (apiKey && isValid) {
      loadModels();
    }
  }, [apiKey, isValid]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-model-selector]')) {
        setIsModelDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const loadModels = async () => {
    if (!apiKey) return;

    setIsLoadingModels(true);
    try {
      const models = await fetchModels(apiKey);
      setAvailableModels(models);
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleValidateApiKey = async () => {
    if (!inputApiKey.trim()) return;

    setIsValidating(true);
    setIsValid(null);

    try {
      const valid = await validateApiKey(inputApiKey.trim());
      setIsValid(valid);

      if (valid) {
        await setApiKey(inputApiKey.trim());
      }
    } catch (error) {
      setIsValid(false);
    } finally {
      setIsValidating(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear all conversation history? This cannot be undone.')) {
      return;
    }

    setIsClearingHistory(true);
    try {
      await saveConversations([]);
      setConversations([]);
    } catch (error) {
      console.error('Failed to clear history:', error);
    } finally {
      setIsClearingHistory(false);
    }
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    setIsModelDropdownOpen(false);
    setModelSearch('');
  };

  return (
    <div
      className={`
        min-h-screen p-8
        ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}
      `}
    >
      <div className="max-w-2xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className={`
              p-3 rounded-xl
              ${isDark ? 'bg-purple-900/50' : 'bg-purple-100'}
            `}
          >
            <Sparkles className={`w-8 h-8 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Cortex Settings</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Configure your AI browser assistant
            </p>
          </div>
        </div>

        {/* API Key Section */}
        <section
          className={`
            p-6 rounded-xl mb-6
            ${isDark ? 'bg-gray-800' : 'bg-white'}
            shadow-sm
          `}
        >
          <div className="flex items-center gap-2 mb-4">
            <Key className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
            <h2 className="text-lg font-semibold">API Configuration</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label
                className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
              >
                OpenRouter API Key
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={inputApiKey}
                  onChange={(e) => {
                    setInputApiKey(e.target.value);
                    setIsValid(null);
                  }}
                  placeholder="sk-or-v1-..."
                  className={`
                    flex-1 px-4 py-2 rounded-lg
                    border outline-none
                    transition-colors
                    ${
                      isDark
                        ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder:text-gray-500 focus:border-purple-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-purple-500'
                    }
                  `}
                />
                <button
                  onClick={handleValidateApiKey}
                  disabled={isValidating || !inputApiKey.trim()}
                  className={`
                    px-4 py-2 rounded-lg font-medium
                    transition-colors
                    disabled:opacity-50 disabled:cursor-not-allowed
                    ${
                      isDark
                        ? 'bg-purple-600 hover:bg-purple-500 text-white'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }
                  `}
                >
                  {isValidating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Validate'
                  )}
                </button>
              </div>

              {/* Validation status */}
              {isValid !== null && (
                <div
                  className={`
                    flex items-center gap-2 mt-2 text-sm
                    ${isValid ? 'text-green-500' : 'text-red-500'}
                  `}
                >
                  {isValid ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      API key is valid
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Invalid API key
                    </>
                  )}
                </div>
              )}
            </div>

            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Get your API key from{' '}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  inline-flex items-center gap-1
                  ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'}
                `}
              >
                OpenRouter
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>
        </section>

        {/* Model Selection Section */}
        <section
          className={`
            p-6 rounded-xl mb-6
            ${isDark ? 'bg-gray-800' : 'bg-white'}
            shadow-sm
          `}
        >
          <div className="flex items-center gap-2 mb-4">
            <Bot className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
            <h2 className="text-lg font-semibold">Model Selection</h2>
          </div>

          <div>
            <label
              className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
            >
              Default Model
            </label>

            {isLoadingModels ? (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading models...
              </div>
            ) : availableModels.length > 0 ? (
              <div className="relative" data-model-selector>
                {/* Selected model display / trigger */}
                <button
                  onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                  className={`
                    w-full px-4 py-3 rounded-lg text-left
                    border outline-none
                    transition-colors
                    flex items-center justify-between
                    ${
                      isDark
                        ? 'bg-gray-700 border-gray-600 text-gray-100 hover:border-purple-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 hover:border-purple-500'
                    }
                  `}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {selectedModelInfo?.name || selectedModel}
                    </div>
                    {selectedModelInfo && (
                      <div className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        ${(parseFloat(selectedModelInfo.pricing.prompt) * 1000000).toFixed(2)}/M input
                        {' · '}
                        ${(parseFloat(selectedModelInfo.pricing.completion) * 1000000).toFixed(2)}/M output
                      </div>
                    )}
                  </div>
                  <ChevronDown className={`w-5 h-5 ml-2 transition-transform ${isModelDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown */}
                {isModelDropdownOpen && (
                  <div
                    className={`
                      absolute z-50 w-full mt-2 rounded-lg shadow-lg
                      border overflow-hidden
                      ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}
                    `}
                  >
                    {/* Search input */}
                    <div className={`p-2 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                      <div className="relative">
                        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                        <input
                          type="text"
                          value={modelSearch}
                          onChange={(e) => setModelSearch(e.target.value)}
                          placeholder="Search models..."
                          autoFocus
                          className={`
                            w-full pl-9 pr-4 py-2 rounded-md text-sm
                            border outline-none
                            ${
                              isDark
                                ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder:text-gray-500 focus:border-purple-500'
                                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-purple-500'
                            }
                          `}
                        />
                      </div>
                    </div>

                    {/* Model list */}
                    <div className="max-h-64 overflow-y-auto">
                      {filteredModels.length > 0 ? (
                        filteredModels.map((model) => (
                          <button
                            key={model.id}
                            onClick={() => handleSelectModel(model.id)}
                            className={`
                              w-full px-4 py-3 text-left
                              transition-colors
                              ${model.id === selectedModel
                                ? isDark
                                  ? 'bg-purple-900/50'
                                  : 'bg-purple-50'
                                : isDark
                                  ? 'hover:bg-gray-700'
                                  : 'hover:bg-gray-50'
                              }
                            `}
                          >
                            <div className="font-medium text-sm">{model.name}</div>
                            <div className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              ${(parseFloat(model.pricing.prompt) * 1000000).toFixed(2)}/M input
                              {' · '}
                              ${(parseFloat(model.pricing.completion) * 1000000).toFixed(2)}/M output
                              {model.context_length && (
                                <> · {(model.context_length / 1000).toFixed(0)}k ctx</>
                              )}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className={`px-4 py-8 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          No models found for "{modelSearch}"
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {apiKey
                  ? 'No models available. Try refreshing.'
                  : 'Enter a valid API key to see available models.'}
              </p>
            )}
          </div>
        </section>

        {/* History Section */}
        <section
          className={`
            p-6 rounded-xl mb-6
            ${isDark ? 'bg-gray-800' : 'bg-white'}
            shadow-sm
          `}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trash2 className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              <h2 className="text-lg font-semibold">Conversation History</h2>
            </div>
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
            </span>
          </div>

          <button
            onClick={handleClearHistory}
            disabled={isClearingHistory || conversations.length === 0}
            className={`
              px-4 py-2 rounded-lg font-medium
              transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
              ${
                isDark
                  ? 'bg-red-900/50 hover:bg-red-900 text-red-300'
                  : 'bg-red-50 hover:bg-red-100 text-red-600'
              }
            `}
          >
            {isClearingHistory ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Clearing...
              </span>
            ) : (
              'Clear All History'
            )}
          </button>
        </section>

        {/* Keyboard Shortcuts Section */}
        <section
          className={`
            p-6 rounded-xl
            ${isDark ? 'bg-gray-800' : 'bg-white'}
            shadow-sm
          `}
        >
          <h2 className="text-lg font-semibold mb-4">Keyboard Shortcuts</h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Open Cortex</span>
              <kbd
                className={`
                  px-2 py-1 rounded text-sm font-mono
                  ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}
                `}
              >
                {navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'}+Shift+K
              </kbd>
            </div>
            <div className="flex items-center justify-between">
              <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                Quick trigger (double-tap)
              </span>
              <kbd
                className={`
                  px-2 py-1 rounded text-sm font-mono
                  ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}
                `}
              >
                {navigator.platform.includes('Mac') ? '⌘⌘' : 'Ctrl Ctrl'}
              </kbd>
            </div>
          </div>

          <p className={`text-sm mt-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            You can customize shortcuts in{' '}
            <a
              href="chrome://extensions/shortcuts"
              onClick={(e) => {
                e.preventDefault();
                chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
              }}
              className={`
                ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'}
              `}
            >
              Chrome extension shortcuts
            </a>
          </p>
        </section>

        {/* Footer */}
        <footer className={`mt-8 text-center text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          <p>Cortex v1.0.0</p>
          <p className="mt-1">
            Made with{' '}
            <span className="text-red-500">♥</span> for productivity
          </p>
        </footer>
      </div>
    </div>
  );
}
