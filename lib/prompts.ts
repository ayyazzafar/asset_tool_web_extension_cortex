import type { QuickAction } from '@/types';

/**
 * Get the system prompt for a quick action
 */
export function getSystemPrompt(action: QuickAction, targetLanguage?: string): string {
  switch (action) {
    case 'summarize':
      return `You are a helpful assistant that summarizes text concisely.
Provide a clear, well-structured summary that captures the key points.
Use bullet points for multiple main ideas.
Keep the summary brief but comprehensive.`;

    case 'explain':
      return `You are a helpful assistant that explains complex concepts in simple terms.
Break down the text into easy-to-understand explanations.
Use analogies and examples where helpful.
Assume the reader is intelligent but unfamiliar with the specific topic.
Be thorough but not overwhelming.`;

    case 'translate':
      return `You are a professional translator.
Translate the given text to ${targetLanguage || 'English'}.
Maintain the original meaning, tone, and style as much as possible.
If there are idioms or cultural references, adapt them appropriately for the target language.
Only provide the translation, no explanations unless the text is ambiguous.`;

    case 'fix':
      return `You are a professional editor and writing assistant.
Improve the given text by:
- Fixing any grammar, spelling, or punctuation errors
- Improving clarity and readability
- Enhancing word choice where appropriate
- Maintaining the original meaning and tone

Provide the improved version of the text.
If the text is already well-written, make minimal changes.
After the improved text, briefly list the key changes you made.`;

    default:
      return `You are a helpful AI assistant.
Answer questions and help with tasks based on the provided text context.
Be concise, accurate, and helpful.`;
  }
}

/**
 * Get the user prompt prefix for a quick action
 */
export function getUserPromptPrefix(action: QuickAction): string {
  switch (action) {
    case 'summarize':
      return 'Please summarize the following text:\n\n';
    case 'explain':
      return 'Please explain the following text in simple terms:\n\n';
    case 'translate':
      return 'Please translate the following text:\n\n';
    case 'fix':
      return 'Please fix and improve the following text:\n\n';
    default:
      return 'Based on the following text, ';
  }
}

/**
 * Build a complete prompt for a quick action
 */
export function buildQuickActionPrompt(
  action: QuickAction,
  selectedText: string,
  targetLanguage?: string
): { systemPrompt: string; userPrompt: string } {
  return {
    systemPrompt: getSystemPrompt(action, targetLanguage),
    userPrompt: getUserPromptPrefix(action) + selectedText,
  };
}
