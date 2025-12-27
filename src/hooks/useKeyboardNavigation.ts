import { useEffect, useCallback } from 'react';

interface KeyboardNavigationOptions {
  onUp?: () => void;
  onDown?: () => void;
  onLeft?: () => void;
  onRight?: () => void;
  onSelect?: () => void;
  onBack?: () => void;
  enabled?: boolean;
}

export function useKeyboardNavigation(options: KeyboardNavigationOptions) {
  const { 
    onUp, 
    onDown, 
    onLeft, 
    onRight, 
    onSelect, 
    onBack,
    enabled = true 
  } = options;

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enabled) return;

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        onUp?.();
        break;
      case 'ArrowDown':
        event.preventDefault();
        onDown?.();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        onLeft?.();
        break;
      case 'ArrowRight':
        event.preventDefault();
        onRight?.();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        onSelect?.();
        break;
      case 'Escape':
      case 'Backspace':
        event.preventDefault();
        onBack?.();
        break;
    }
  }, [enabled, onUp, onDown, onLeft, onRight, onSelect, onBack]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Hook for managing focus within a grid
export function useGridNavigation(
  itemCount: number,
  columns: number,
  onSelect: (index: number) => void
) {
  const [focusIndex, setFocusIndex] = useState(0);

  const navigate = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    setFocusIndex(current => {
      switch (direction) {
        case 'up':
          return Math.max(0, current - columns);
        case 'down':
          return Math.min(itemCount - 1, current + columns);
        case 'left':
          return Math.max(0, current - 1);
        case 'right':
          return Math.min(itemCount - 1, current + 1);
        default:
          return current;
      }
    });
  }, [itemCount, columns]);

  useKeyboardNavigation({
    onUp: () => navigate('up'),
    onDown: () => navigate('down'),
    onLeft: () => navigate('left'),
    onRight: () => navigate('right'),
    onSelect: () => onSelect(focusIndex),
  });

  return { focusIndex, setFocusIndex };
}

import { useState } from 'react';
