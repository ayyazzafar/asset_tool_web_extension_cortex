import { useEffect, useCallback, useState } from 'react';
import { X, Maximize2, Minimize2, Minus } from 'lucide-react';
import { QuickActions } from './QuickActions';
import { ChatInput } from './ChatInput';
import { MessageList } from './MessageList';
import { useChatStore } from '@/stores/chat';
import { useSettingsStore } from '@/stores/settings';
import { streamChat, getErrorMessage } from '@/lib/openrouter';
import { buildQuickActionPrompt } from '@/lib/prompts';
import type { QuickAction } from '@/types';

interface ChatModalProps {
  isDark?: boolean;
  onClose: () => void;
}

export function ChatModal({ isDark, onClose }: ChatModalProps) {
  const {
    selectedText,
    currentConversation,
    isStreaming,
    streamingContent,
    error,
    startNewConversation,
    addUserMessage,
    updateStreamingContent,
    finalizeStreaming,
    setStreaming,
    setError,
    clearError,
  } = useChatStore();

  const { apiKey, selectedModel, lastLanguage } = useSettingsStore();

  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Initialize conversation on mount
  useEffect(() => {
    if (!currentConversation) {
      startNewConversation(selectedText || '', window.location.href);
    }
  }, [currentConversation, selectedText, startNewConversation]);

  // Check if we have selected text
  const hasSelectedText = selectedText && selectedText.trim().length > 0;

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isExpanded) {
          setIsExpanded(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isExpanded]);

  // Clean up abort controller on unmount
  useEffect(() => {
    return () => {
      abortController?.abort();
    };
  }, [abortController]);

  const sendMessage = useCallback(
    async (
      content: string,
      systemPrompt?: string,
      action?: QuickAction
    ) => {
      if (!apiKey) {
        setError('Please set your OpenRouter API key in settings.');
        return;
      }

      if (!currentConversation) {
        setError('No active conversation');
        return;
      }

      clearError();
      setStreaming(true);

      // Add user message
      await addUserMessage(content, action);

      // Create abort controller
      const controller = new AbortController();
      setAbortController(controller);

      try {
        // Build messages array
        const messages = [
          ...(systemPrompt ? [{ role: 'system' as const, content: systemPrompt }] : []),
          ...currentConversation.messages.map((m) => ({
            role: m.role as 'user' | 'assistant' | 'system',
            content: m.content,
          })),
          { role: 'user' as const, content },
        ];

        // Stream the response
        let fullContent = '';
        for await (const chunk of streamChat(
          messages,
          selectedModel,
          apiKey,
          controller.signal
        )) {
          fullContent += chunk;
          updateStreamingContent(fullContent);
        }

        // Finalize the streaming
        await finalizeStreaming();
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(getErrorMessage(err));
        }
      } finally {
        setAbortController(null);
        setStreaming(false);
      }
    },
    [
      apiKey,
      selectedModel,
      currentConversation,
      addUserMessage,
      updateStreamingContent,
      finalizeStreaming,
      setStreaming,
      setError,
      clearError,
    ]
  );

  const handleQuickAction = useCallback(
    async (action: QuickAction, targetLanguage?: string) => {
      const { systemPrompt, userPrompt } = buildQuickActionPrompt(
        action,
        selectedText,
        targetLanguage
      );
      await sendMessage(userPrompt, systemPrompt, action);
    },
    [selectedText, sendMessage]
  );

  const handleSendMessage = useCallback(
    async (content: string) => {
      // For free-form chat, include the selected text as context in first message (if any)
      const isFirstMessage = !currentConversation?.messages.length;
      let messageContent = content;

      if (isFirstMessage && hasSelectedText) {
        messageContent = `Context (selected text):\n"${selectedText}"\n\nUser question:\n${content}`;
      }

      await sendMessage(messageContent);
    },
    [selectedText, hasSelectedText, currentConversation, sendMessage]
  );

  const handleCancel = useCallback(() => {
    abortController?.abort();
    setStreaming(false);
  }, [abortController, setStreaming]);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
    setIsMinimized(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  // Minimized view
  if (isMinimized) {
    return (
      <div
        data-cortex="modal-minimized"
        className={`
          fixed bottom-4 right-4 z-[2147483646]
          rounded-xl shadow-2xl
          ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}
        `}
      >
        <div
          className={`
            flex items-center gap-3 px-4 py-3
            cursor-pointer
          `}
          onClick={toggleMinimize}
        >
          <div className="flex items-center gap-2">
            <span className="font-semibold">Cortex</span>
            <span
              className={`
                text-xs px-2 py-0.5 rounded-full
                ${isDark ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-700'}
              `}
            >
              AI
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMinimize();
              }}
              className={`
                p-1.5 rounded-lg transition-colors
                ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}
              `}
              title="Restore"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className={`
                p-1.5 rounded-lg transition-colors
                ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}
              `}
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-cortex="modal-backdrop"
      className={`
        fixed inset-0 z-[2147483646] flex items-center justify-center
        ${isExpanded ? '' : ''}
      `}
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExpanded) {
          onClose();
        }
      }}
    >
      <div
        data-cortex="modal"
        className={`
          relative flex flex-col
          shadow-2xl
          transition-all duration-300 ease-in-out
          ${isExpanded
            ? 'w-full h-full rounded-none'
            : 'w-full max-w-2xl max-h-[80vh] rounded-2xl animate-scale-in'
          }
          ${isDark ? 'bg-gray-900 text-gray-100' : 'bg-white text-gray-900'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`
            flex items-center justify-between
            px-6 py-4 border-b flex-shrink-0
            ${isDark ? 'border-gray-800' : 'border-gray-200'}
          `}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">Cortex</span>
            <span
              className={`
                text-xs px-2 py-0.5 rounded-full
                ${isDark ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-700'}
              `}
            >
              AI
            </span>
          </div>
          <div className="flex items-center gap-1">
            {/* Minimize button */}
            <button
              onClick={toggleMinimize}
              className={`
                p-2 rounded-lg transition-colors
                ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}
              `}
              title="Minimize"
            >
              <Minus className="w-5 h-5" />
            </button>
            {/* Expand/Collapse button */}
            <button
              onClick={toggleExpand}
              className={`
                p-2 rounded-lg transition-colors
                ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}
              `}
              title={isExpanded ? 'Restore' : 'Expand'}
            >
              {isExpanded ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </button>
            {/* Close button */}
            <button
              onClick={onClose}
              className={`
                p-2 rounded-lg transition-colors
                ${isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}
              `}
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selected text preview - only show if there's text */}
        {hasSelectedText && (
          <div
            className={`
              px-6 py-3 border-b text-sm flex-shrink-0
              ${isDark ? 'border-gray-800 bg-gray-800/50' : 'border-gray-100 bg-gray-50'}
            `}
          >
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'} mb-1`}>
              Selected text:
            </p>
            <p className={`line-clamp-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              "{selectedText.length > 200 ? selectedText.slice(0, 200) + '...' : selectedText}"
            </p>
          </div>
        )}

        {/* Quick actions - only show if there's selected text */}
        {hasSelectedText && !currentConversation?.messages.length && (
          <div className="flex-shrink-0">
            <QuickActions
              onAction={handleQuickAction}
              isLoading={isStreaming}
              isDark={isDark}
              lastLanguage={lastLanguage}
            />
          </div>
        )}

        {/* Messages */}
        <div
          className={`
            flex-1 overflow-y-auto
            ${isExpanded ? 'min-h-0' : 'min-h-[200px] max-h-[400px]'}
          `}
        >
          <MessageList
            messages={currentConversation?.messages || []}
            streamingContent={streamingContent}
            isStreaming={isStreaming}
            isDark={isDark}
          />
        </div>

        {/* Error message */}
        {error && (
          <div
            className={`
              mx-6 my-2 px-4 py-2 rounded-lg text-sm flex-shrink-0
              ${isDark ? 'bg-red-900/50 text-red-300' : 'bg-red-50 text-red-700'}
            `}
          >
            {error}
            {error.includes('API key') && (
              <button
                onClick={() => chrome.runtime.openOptionsPage()}
                className={`
                  ml-2 underline
                  ${isDark ? 'text-red-200' : 'text-red-600'}
                `}
              >
                Open Settings
              </button>
            )}
          </div>
        )}

        {/* Input */}
        <div className={`border-t flex-shrink-0 ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <ChatInput
            onSend={handleSendMessage}
            onCancel={handleCancel}
            isLoading={isStreaming}
            isDark={isDark}
            placeholder={
              currentConversation?.messages.length
                ? 'Continue the conversation...'
                : hasSelectedText
                ? 'Or ask a question about the text...'
                : 'Ask me anything...'
            }
          />
        </div>
      </div>
    </div>
  );
}
