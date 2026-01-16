import { useState } from 'react';
import { FileText, HelpCircle, Languages, Wand2, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type QuickAction, type LanguageCode } from '@/types';
import { useSettingsStore } from '@/stores/settings';

interface QuickActionsProps {
  onAction: (action: QuickAction, targetLanguage?: string) => void;
  isLoading: boolean;
  isDark?: boolean;
  lastLanguage: string;
}

export function QuickActions({
  onAction,
  isLoading,
  isDark,
  lastLanguage,
}: QuickActionsProps) {
  const [showLanguages, setShowLanguages] = useState(false);
  const { setLastLanguage } = useSettingsStore();

  const handleTranslate = async (languageCode: string) => {
    await setLastLanguage(languageCode);
    setShowLanguages(false);
    const language = SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
    onAction('translate', language?.name || 'English');
  };

  const actions = [
    {
      id: 'summarize' as const,
      label: 'Summarize',
      icon: FileText,
      description: 'Get a concise summary',
    },
    {
      id: 'explain' as const,
      label: 'Explain',
      icon: HelpCircle,
      description: 'Explain in simple terms',
    },
    {
      id: 'translate' as const,
      label: 'Translate',
      icon: Languages,
      description: 'Translate to another language',
      hasDropdown: true,
    },
    {
      id: 'fix' as const,
      label: 'Fix Writing',
      icon: Wand2,
      description: 'Fix grammar & improve clarity',
    },
  ];

  return (
    <div
      className={`
        px-6 py-4 border-b
        ${isDark ? 'border-gray-800' : 'border-gray-200'}
      `}
    >
      <p
        className={`
          text-sm mb-3
          ${isDark ? 'text-gray-400' : 'text-gray-500'}
        `}
      >
        Quick actions:
      </p>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <div key={action.id} className="relative">
            <button
              onClick={() => {
                if (action.hasDropdown) {
                  setShowLanguages(!showLanguages);
                } else {
                  onAction(action.id);
                }
              }}
              disabled={isLoading}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg
                text-sm font-medium
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                ${
                  isDark
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                }
              `}
              title={action.description}
            >
              <action.icon className="w-4 h-4" />
              {action.label}
              {action.hasDropdown && <ChevronDown className="w-3 h-3 ml-1" />}
            </button>

            {/* Language dropdown for translate */}
            {action.hasDropdown && showLanguages && (
              <div
                className={`
                  absolute top-full left-0 mt-2
                  w-48 max-h-64 overflow-y-auto
                  rounded-lg shadow-lg
                  z-50 animate-fade-in
                  ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}
                `}
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleTranslate(lang.code)}
                    className={`
                      w-full text-left px-4 py-2 text-sm
                      first:rounded-t-lg last:rounded-b-lg
                      ${
                        lang.code === lastLanguage
                          ? isDark
                            ? 'bg-purple-900/50 text-purple-300'
                            : 'bg-purple-50 text-purple-700'
                          : isDark
                          ? 'hover:bg-gray-700 text-gray-200'
                          : 'hover:bg-gray-100 text-gray-700'
                      }
                    `}
                  >
                    {lang.name}
                    {lang.code === lastLanguage && (
                      <span className="ml-2 text-xs opacity-70">(last used)</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
