import { useEffect, useRef, useState } from 'react';
import { Copy, Check, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { ChatMessage } from '@/types';

interface MessageListProps {
  messages: ChatMessage[];
  streamingContent: string;
  isStreaming: boolean;
  isDark?: boolean;
}

export function MessageList({
  messages,
  streamingContent,
  isStreaming,
  isDark,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Select a quick action or ask a question below
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {messages.map((message) => (
        <Message key={message.id} message={message} isDark={isDark} />
      ))}

      {/* Streaming message */}
      {isStreaming && streamingContent && (
        <div className="animate-fade-in">
          <Message
            message={{
              id: 'streaming',
              role: 'assistant',
              content: streamingContent,
              timestamp: new Date(),
            }}
            isDark={isDark}
            isStreaming
          />
        </div>
      )}

      {/* Loading indicator */}
      {isStreaming && !streamingContent && (
        <div className="flex items-center gap-2 px-4 py-3">
          <div
            className={`
              flex items-center justify-center w-8 h-8 rounded-full
              ${isDark ? 'bg-purple-900/50' : 'bg-purple-100'}
            `}
          >
            <Sparkles
              className={`w-4 h-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}
            />
          </div>
          <div className="flex gap-1">
            <span
              className={`
                w-2 h-2 rounded-full animate-bounce
                ${isDark ? 'bg-gray-500' : 'bg-gray-400'}
              `}
              style={{ animationDelay: '0ms' }}
            />
            <span
              className={`
                w-2 h-2 rounded-full animate-bounce
                ${isDark ? 'bg-gray-500' : 'bg-gray-400'}
              `}
              style={{ animationDelay: '150ms' }}
            />
            <span
              className={`
                w-2 h-2 rounded-full animate-bounce
                ${isDark ? 'bg-gray-500' : 'bg-gray-400'}
              `}
              style={{ animationDelay: '300ms' }}
            />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

interface MessageProps {
  message: ChatMessage;
  isDark?: boolean;
  isStreaming?: boolean;
}

function Message({ message, isDark, isStreaming }: MessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 flex items-center justify-center
          w-8 h-8 rounded-full
          ${
            isUser
              ? isDark
                ? 'bg-gray-700'
                : 'bg-gray-200'
              : isDark
              ? 'bg-purple-900/50'
              : 'bg-purple-100'
          }
        `}
      >
        {isUser ? (
          <User className={`w-4 h-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} />
        ) : (
          <Sparkles
            className={`w-4 h-4 ${isDark ? 'text-purple-400' : 'text-purple-600'}`}
          />
        )}
      </div>

      {/* Message content */}
      <div className={`flex-1 ${isUser ? 'text-right' : ''}`}>
        <div
          className={`
            inline-block max-w-[85%] px-4 py-2 rounded-2xl
            text-sm leading-relaxed
            ${
              isUser
                ? isDark
                  ? 'bg-purple-600 text-white'
                  : 'bg-purple-600 text-white'
                : isDark
                ? 'bg-gray-800 text-gray-100'
                : 'bg-gray-100 text-gray-900'
            }
            ${isStreaming ? 'animate-pulse' : ''}
          `}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap break-words">{message.content}</div>
          ) : (
            <MarkdownContent content={message.content} isDark={isDark} />
          )}

          {/* Copy button for assistant messages */}
          {!isUser && !isStreaming && message.content && (
            <button
              onClick={handleCopy}
              className={`
                mt-2 flex items-center gap-1 text-xs
                transition-colors
                ${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}
              `}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy
                </>
              )}
            </button>
          )}
        </div>

        {/* Action badge */}
        {message.action && (
          <span
            className={`
              inline-block mt-1 text-xs
              ${isDark ? 'text-gray-500' : 'text-gray-400'}
            `}
          >
            {message.action}
          </span>
        )}
      </div>
    </div>
  );
}

// Markdown content renderer with custom styling
function MarkdownContent({ content, isDark }: { content: string; isDark?: boolean }) {
  return (
    <div className="markdown-content prose prose-sm max-w-none break-words">
      <ReactMarkdown
        components={{
          // Headings
          h1: ({ children }) => (
            <h1 className={`text-lg font-bold mt-3 mb-2 first:mt-0 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className={`text-base font-bold mt-3 mb-2 first:mt-0 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className={`text-sm font-bold mt-2 mb-1 first:mt-0 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              {children}
            </h3>
          ),
          // Paragraphs
          p: ({ children }) => (
            <p className="my-2 first:mt-0 last:mb-0">{children}</p>
          ),
          // Lists
          ul: ({ children }) => (
            <ul className="my-2 ml-4 list-disc space-y-1">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 ml-4 list-decimal space-y-1">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed">{children}</li>
          ),
          // Code blocks
          code: ({ className, children, ...props }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code
                  className={`
                    px-1.5 py-0.5 rounded text-xs font-mono
                    ${isDark ? 'bg-gray-700 text-purple-300' : 'bg-gray-200 text-purple-700'}
                  `}
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <code
                className={`
                  block my-2 p-3 rounded-lg text-xs font-mono overflow-x-auto
                  ${isDark ? 'bg-gray-900 text-gray-300' : 'bg-gray-800 text-gray-100'}
                `}
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-2 first:mt-0 last:mb-0">{children}</pre>
          ),
          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline ${isDark ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-700'}`}
            >
              {children}
            </a>
          ),
          // Blockquotes
          blockquote: ({ children }) => (
            <blockquote
              className={`
                my-2 pl-3 border-l-2
                ${isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-600'}
              `}
            >
              {children}
            </blockquote>
          ),
          // Strong/Bold
          strong: ({ children }) => (
            <strong className="font-semibold">{children}</strong>
          ),
          // Emphasis/Italic
          em: ({ children }) => (
            <em className="italic">{children}</em>
          ),
          // Horizontal rule
          hr: () => (
            <hr className={`my-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
