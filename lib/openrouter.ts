import type { OpenRouterModel, OpenRouterStreamChunk, APIError } from '@/types';

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

/**
 * Validate an OpenRouter API key
 */
export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${OPENROUTER_BASE_URL}/auth/key`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Fetch available models from OpenRouter
 */
export async function fetchModels(apiKey: string): Promise<OpenRouterModel[]> {
  const response = await fetch(`${OPENROUTER_BASE_URL}/models`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    throw createAPIError(response.status, 'Failed to fetch models');
  }

  const data = await response.json();
  return data.data || [];
}

/**
 * Stream a chat completion from OpenRouter
 */
export async function* streamChat(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: string,
  apiKey: string,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'chrome-extension://cortex',
      'X-Title': 'Cortex',
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw createAPIError(
      response.status,
      errorData.error?.message || 'API request failed'
    );
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw createAPIError(500, 'No response body');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmedLine = line.trim();

        if (!trimmedLine || !trimmedLine.startsWith('data: ')) {
          continue;
        }

        const data = trimmedLine.slice(6); // Remove 'data: ' prefix

        if (data === '[DONE]') {
          return;
        }

        try {
          const chunk: OpenRouterStreamChunk = JSON.parse(data);
          const content = chunk.choices?.[0]?.delta?.content;

          if (content) {
            yield content;
          }
        } catch {
          // Skip invalid JSON chunks
          continue;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Non-streaming chat completion
 */
export async function chat(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  model: string,
  apiKey: string
): Promise<string> {
  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'chrome-extension://cortex',
      'X-Title': 'Cortex',
    },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw createAPIError(
      response.status,
      errorData.error?.message || 'API request failed'
    );
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

/**
 * Create a standardized API error
 */
function createAPIError(status: number, message: string): APIError {
  let code = 'UNKNOWN_ERROR';

  switch (status) {
    case 401:
      code = 'INVALID_API_KEY';
      message = 'Invalid API key. Please check your settings.';
      break;
    case 402:
      code = 'INSUFFICIENT_CREDITS';
      message = 'Insufficient credits. Please add credits to your OpenRouter account.';
      break;
    case 429:
      code = 'RATE_LIMITED';
      message = 'Rate limited. Please try again in a moment.';
      break;
    case 500:
    case 502:
    case 503:
      code = 'SERVER_ERROR';
      message = 'Server error. Please try again later.';
      break;
  }

  return { code, message, status };
}

/**
 * Check if error is an API error
 */
export function isAPIError(error: unknown): error is APIError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: unknown): string {
  if (isAPIError(error)) {
    return error.message;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return 'Request was cancelled.';
    }
    return error.message;
  }

  return 'An unexpected error occurred.';
}
