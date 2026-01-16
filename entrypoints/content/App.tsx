import { useEffect, useCallback, useRef } from 'react';
import { FloatingIcon } from '@/components/FloatingIcon';
import { ChatModal } from '@/components/ChatModal';
import { useSelection } from '@/hooks/useSelection';
import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/stores/chat';
import { useSettingsStore } from '@/stores/settings';

export function App() {
  const { selection, clearSelection } = useSelection();
  const { isDark } = useTheme();
  const { isModalOpen, openModal, closeModal, reset, setSelectedText } = useChatStore();
  const { initialize } = useSettingsStore();

  // Track double-tap for Cmd/Ctrl
  const lastKeyPress = useRef<number>(0);
  const DOUBLE_TAP_THRESHOLD = 300; // ms

  // Initialize settings on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Open modal with current selection or prompt for selection
  const openCortexModal = useCallback(() => {
    const windowSelection = window.getSelection();
    const text = windowSelection?.toString().trim();

    if (text && text.length > 0) {
      // If there's a selection, use it
      const range = windowSelection!.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      openModal({
        x: rect.right + window.scrollX,
        y: rect.top + window.scrollY,
        text,
      });
    } else {
      // Open with empty selection - user can type their question
      setSelectedText('');
      openModal({
        x: window.innerWidth / 2,
        y: window.innerHeight / 3,
        text: '',
      });
    }
  }, [openModal, setSelectedText]);

  // Listen for keyboard shortcut messages from background script
  useEffect(() => {
    const handleMessage = (message: { type: string }) => {
      if (message.type === 'OPEN_CORTEX') {
        openCortexModal();
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [openCortexModal]);

  // Handle double-tap Cmd/Ctrl
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd (Mac) or Ctrl (Windows/Linux)
      if (e.key === 'Meta' || e.key === 'Control') {
        const now = Date.now();
        if (now - lastKeyPress.current < DOUBLE_TAP_THRESHOLD) {
          // Double-tap detected!
          e.preventDefault();
          openCortexModal();
          lastKeyPress.current = 0; // Reset
        } else {
          lastKeyPress.current = now;
        }
      } else {
        // Reset on other keys
        lastKeyPress.current = 0;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openCortexModal]);

  const handleIconClick = () => {
    if (selection) {
      openModal(selection);
      clearSelection();
    }
  };

  const handleCloseModal = () => {
    closeModal();
    reset();
  };

  return (
    <>
      {/* Floating icon - shows when text is selected */}
      {selection && !isModalOpen && (
        <FloatingIcon
          position={selection}
          onClick={handleIconClick}
          isDark={isDark}
        />
      )}

      {/* Chat modal */}
      {isModalOpen && <ChatModal isDark={isDark} onClose={handleCloseModal} />}
    </>
  );
}
