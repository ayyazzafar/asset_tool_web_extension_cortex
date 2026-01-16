import { create } from 'zustand';
import type { ChatMessage, Conversation, QuickAction, SelectionPosition } from '@/types';

// Storage key for conversations
const CONVERSATIONS_KEY = 'cortex_conversations';

// Helper to generate unique IDs
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Storage helpers using chrome.storage.local
async function getAllConversations(): Promise<Conversation[]> {
  const result = await chrome.storage.local.get(CONVERSATIONS_KEY);
  return (result[CONVERSATIONS_KEY] as Conversation[]) || [];
}

async function saveConversations(conversations: Conversation[]): Promise<void> {
  await chrome.storage.local.set({ [CONVERSATIONS_KEY]: conversations });
}

async function saveConversation(conversation: Conversation): Promise<void> {
  const conversations = await getAllConversations();
  const index = conversations.findIndex((c) => c.id === conversation.id);

  if (index >= 0) {
    conversations[index] = conversation;
  } else {
    conversations.unshift(conversation); // Add to beginning
  }

  // Keep only last 100 conversations
  const trimmed = conversations.slice(0, 100);
  await saveConversations(trimmed);
}

interface ChatState {
  // UI State
  isModalOpen: boolean;
  selectionPosition: SelectionPosition | null;

  // Conversation State
  currentConversation: Conversation | null;
  selectedText: string;
  isStreaming: boolean;
  streamingContent: string;
  error: string | null;

  // Actions
  openModal: (position: SelectionPosition) => void;
  closeModal: () => void;
  setSelectedText: (text: string) => void;

  // Conversation Actions
  startNewConversation: (selectedText: string, url: string) => Promise<void>;
  loadConversation: (id: string) => Promise<void>;
  addUserMessage: (content: string, action?: QuickAction) => Promise<ChatMessage>;
  addAssistantMessage: (content: string) => Promise<ChatMessage>;
  updateStreamingContent: (content: string) => void;
  finalizeStreaming: () => Promise<void>;
  setStreaming: (isStreaming: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  isModalOpen: false,
  selectionPosition: null,
  currentConversation: null,
  selectedText: '',
  isStreaming: false,
  streamingContent: '',
  error: null,
};

export const useChatStore = create<ChatState>((set, get) => ({
  ...initialState,

  // UI Actions
  openModal: (position: SelectionPosition) => {
    set({
      isModalOpen: true,
      selectionPosition: position,
      selectedText: position.text,
      error: null,
    });
  },

  closeModal: () => {
    set({
      isModalOpen: false,
      selectionPosition: null,
      isStreaming: false,
      streamingContent: '',
    });
  },

  setSelectedText: (text: string) => {
    set({ selectedText: text });
  },

  // Conversation Actions
  startNewConversation: async (selectedText: string, url: string) => {
    try {
      const now = new Date();
      const conversation: Conversation = {
        id: generateId(),
        title: selectedText.slice(0, 50) || 'New Chat',
        selectedText,
        url,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };

      await saveConversation(conversation);

      set({
        currentConversation: conversation,
        selectedText,
        error: null,
      });
    } catch (error) {
      set({ error: 'Failed to start conversation' });
    }
  },

  loadConversation: async (id: string) => {
    try {
      const conversations = await getAllConversations();
      const conversation = conversations.find((c) => c.id === id);

      if (conversation) {
        set({
          currentConversation: conversation,
          selectedText: conversation.selectedText,
          error: null,
        });
      }
    } catch (error) {
      set({ error: 'Failed to load conversation' });
    }
  },

  addUserMessage: async (content: string, action?: QuickAction) => {
    const { currentConversation } = get();
    if (!currentConversation) {
      throw new Error('No active conversation');
    }

    const message: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
      action,
    };

    const updatedConversation = {
      ...currentConversation,
      messages: [...currentConversation.messages, message],
      updatedAt: new Date(),
    };

    await saveConversation(updatedConversation);

    set({ currentConversation: updatedConversation });

    return message;
  },

  addAssistantMessage: async (content: string) => {
    const { currentConversation } = get();
    if (!currentConversation) {
      throw new Error('No active conversation');
    }

    const message: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content,
      timestamp: new Date(),
    };

    const updatedConversation = {
      ...currentConversation,
      messages: [...currentConversation.messages, message],
      updatedAt: new Date(),
    };

    await saveConversation(updatedConversation);

    set({
      currentConversation: updatedConversation,
      streamingContent: '',
    });

    return message;
  },

  updateStreamingContent: (content: string) => {
    set({ streamingContent: content });
  },

  finalizeStreaming: async () => {
    const { currentConversation, streamingContent } = get();
    if (!currentConversation || !streamingContent) return;

    await get().addAssistantMessage(streamingContent);
    set({ isStreaming: false, streamingContent: '' });
  },

  setStreaming: (isStreaming: boolean) => {
    set({ isStreaming });
    if (!isStreaming) {
      set({ streamingContent: '' });
    }
  },

  setError: (error: string | null) => {
    set({ error, isStreaming: false });
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set(initialState);
  },
}));

// Export helper for options page to get all conversations
export { getAllConversations, saveConversations };
