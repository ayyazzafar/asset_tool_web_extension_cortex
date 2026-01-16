import { useState, useEffect, useCallback, useRef } from 'react';
import type { SelectionPosition } from '@/types';

interface UseSelectionOptions {
  debounceMs?: number;
  minLength?: number;
}

export function useSelection(options: UseSelectionOptions = {}) {
  const { debounceMs = 100, minLength = 3 } = options;

  const [selection, setSelection] = useState<SelectionPosition | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSelection = useCallback(() => {
    setSelection(null);
  }, []);

  const handleSelectionChange = useCallback(() => {
    // Clear any pending debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      const windowSelection = window.getSelection();

      if (!windowSelection || windowSelection.isCollapsed) {
        setSelection(null);
        return;
      }

      const text = windowSelection.toString().trim();

      if (text.length < minLength) {
        setSelection(null);
        return;
      }

      // Get the position of the selection
      const range = windowSelection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // Position the icon near the end of the selection
      const position: SelectionPosition = {
        x: rect.right + window.scrollX,
        y: rect.top + window.scrollY - 10, // Slightly above the selection
        text,
      };

      setSelection(position);
    }, debounceMs);
  }, [debounceMs, minLength]);

  useEffect(() => {
    // Listen for mouseup to detect selection changes
    const handleMouseUp = () => {
      // Small delay to ensure selection is finalized
      setTimeout(handleSelectionChange, 10);
    };

    // Listen for keyup to detect keyboard selections
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey) {
        handleSelectionChange();
      }
    };

    // Clear selection when clicking outside
    const handleMouseDown = (e: MouseEvent) => {
      // Check if clicking on the Cortex UI
      const target = e.target as HTMLElement;
      if (target.closest('[data-cortex]')) {
        return; // Don't clear if clicking on our UI
      }

      // Only clear if there's no selection happening
      const windowSelection = window.getSelection();
      if (!windowSelection || windowSelection.isCollapsed) {
        setSelection(null);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('mousedown', handleMouseDown);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [handleSelectionChange]);

  return {
    selection,
    clearSelection,
  };
}
