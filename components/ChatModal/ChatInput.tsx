import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Send, Square } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  onCancel: () => void;
  isLoading: boolean;
  isDark?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  onCancel,
  isLoading,
  isDark,
  placeholder = 'Ask a question...',
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  }, [value]);

  // Focus on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (trimmed && !isLoading) {
      onSend(trimmed);
      setValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-4">
      <div
        className={`
          flex items-end gap-2 p-3 rounded-xl
          ${isDark ? 'bg-gray-800' : 'bg-gray-100'}
        `}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={1}
          className={`
            flex-1 resize-none
            bg-transparent outline-none
            text-sm leading-relaxed
            placeholder:opacity-50
            disabled:opacity-50
            ${isDark ? 'text-gray-100 placeholder:text-gray-500' : 'text-gray-900 placeholder:text-gray-400'}
          `}
          style={{ maxHeight: '150px' }}
        />
        {isLoading ? (
          <button
            onClick={onCancel}
            className={`
              p-2 rounded-lg
              transition-colors
              ${
                isDark
                  ? 'bg-red-900/50 hover:bg-red-900 text-red-300'
                  : 'bg-red-100 hover:bg-red-200 text-red-600'
              }
            `}
            title="Cancel"
          >
            <Square className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!value.trim()}
            className={`
              p-2 rounded-lg
              transition-all duration-200
              disabled:opacity-30 disabled:cursor-not-allowed
              ${
                isDark
                  ? 'bg-purple-600 hover:bg-purple-500 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }
            `}
            title="Send (Enter)"
          >
            <Send className="w-4 h-4" />
          </button>
        )}
      </div>
      <p
        className={`
          text-xs mt-2 text-center
          ${isDark ? 'text-gray-500' : 'text-gray-400'}
        `}
      >
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
