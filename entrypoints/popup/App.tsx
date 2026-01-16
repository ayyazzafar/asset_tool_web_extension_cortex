import { useEffect, useState } from 'react';
import { Sparkles, Settings, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { useSettingsStore } from '@/stores/settings';
import { useTheme } from '@/hooks/useTheme';

function App() {
  const { isDark } = useTheme();
  const { apiKey, selectedModel, initialize } = useSettingsStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initialize().then(() => setIsLoading(false));
  }, [initialize]);

  const handleOpenSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  if (isLoading) {
    return (
      <div
        className={`
          w-72 p-6 flex items-center justify-center
          ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}
        `}
      >
        <div className="animate-pulse flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        w-72 p-4
        ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}
      `}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div
          className={`
            p-2 rounded-lg
            ${isDark ? 'bg-purple-900/50' : 'bg-purple-100'}
          `}
        >
          <Sparkles className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
        </div>
        <div>
          <h1 className="font-semibold">Cortex</h1>
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            AI Browser Assistant
          </p>
        </div>
      </div>

      {/* Status */}
      <div
        className={`
          p-3 rounded-lg mb-4
          ${isDark ? 'bg-gray-800' : 'bg-gray-50'}
        `}
      >
        <div className="flex items-center gap-2 mb-2">
          {apiKey ? (
            <>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                API Key configured
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 text-red-500" />
              <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                API Key not set
              </span>
            </>
          )}
        </div>

        {apiKey && (
          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Model: {selectedModel.split('/').pop()}
          </p>
        )}
      </div>

      {/* Quick tip */}
      <div
        className={`
          p-3 rounded-lg mb-4 text-sm
          ${isDark ? 'bg-purple-900/30 text-purple-300' : 'bg-purple-50 text-purple-700'}
        `}
      >
        <p className="font-medium mb-1">How to use:</p>
        <p className={isDark ? 'text-purple-300/80' : 'text-purple-600'}>
          Select any text on a webpage and click the sparkle icon that appears.
        </p>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <button
          onClick={handleOpenSettings}
          className={`
            w-full flex items-center justify-center gap-2
            px-4 py-2 rounded-lg
            font-medium text-sm
            transition-colors
            ${
              isDark
                ? 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }
          `}
        >
          <Settings className="w-4 h-4" />
          Open Settings
        </button>

        <a
          href="https://openrouter.ai/keys"
          target="_blank"
          rel="noopener noreferrer"
          className={`
            w-full flex items-center justify-center gap-2
            px-4 py-2 rounded-lg
            font-medium text-sm
            transition-colors
            ${
              isDark
                ? 'text-purple-400 hover:text-purple-300'
                : 'text-purple-600 hover:text-purple-700'
            }
          `}
        >
          Get API Key
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Footer */}
      <p
        className={`
          text-xs text-center mt-4
          ${isDark ? 'text-gray-500' : 'text-gray-400'}
        `}
      >
        v1.0.0
      </p>
    </div>
  );
}

export default App;
