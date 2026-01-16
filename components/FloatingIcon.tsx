import { Sparkles } from 'lucide-react';
import type { SelectionPosition } from '@/types';

interface FloatingIconProps {
  position: SelectionPosition;
  onClick: () => void;
  isDark?: boolean;
}

export function FloatingIcon({ position, onClick, isDark }: FloatingIconProps) {
  return (
    <button
      data-cortex="floating-icon"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      style={{
        position: 'absolute',
        left: `${position.x + 8}px`,
        top: `${position.y}px`,
        zIndex: 2147483647, // Maximum z-index
      }}
      className={`
        flex items-center justify-center
        w-8 h-8 rounded-full
        shadow-lg border
        cursor-pointer
        transition-all duration-200 ease-out
        animate-scale-in
        hover:scale-110 hover:shadow-xl
        active:scale-95
        ${
          isDark
            ? 'bg-gray-800 border-gray-700 text-purple-400 hover:bg-gray-700'
            : 'bg-white border-gray-200 text-purple-600 hover:bg-gray-50'
        }
      `}
      title="Open Cortex AI"
    >
      <Sparkles className="w-4 h-4" />
    </button>
  );
}
