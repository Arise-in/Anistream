import { useCallback, useRef, useState } from 'react';

type LongPressEvent = React.MouseEvent | React.TouchEvent | React.KeyboardEvent;

interface LongPressOptions {
  threshold?: number;
  onLongPress: (e: LongPressEvent) => void;
  onClick?: (e: LongPressEvent) => void;
}

export const useLongPress = ({ threshold = 500, onLongPress, onClick }: LongPressOptions) => {
  const [isLongPressActive, setIsLongPressActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggered = useRef(false);
  const isPressed = useRef(false);
  const startPos = useRef<{ x: number, y: number } | null>(null);
  const MOVE_THRESHOLD = 15; // pixels

  const getEventPos = (e: LongPressEvent) => {
    if ('touches' in e && e.touches && e.touches[0]) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    if ('clientX' in e && 'clientY' in e) {
      return { x: e.clientX, y: e.clientY };
    }
    return { x: 0, y: 0 };
  };

  const start = useCallback(
    (e: LongPressEvent) => {
      // Don't start if it's not a primary click or touch
      if (e.type === 'mousedown' && (e as React.MouseEvent).button !== 0) return;

      if ('persist' in e) {
        e.persist();
      }
      isPressed.current = true;
      isLongPressTriggered.current = false;
      startPos.current = getEventPos(e);
      
      timerRef.current = setTimeout(() => {
        if (isPressed.current) {
          onLongPress(e);
          isLongPressTriggered.current = true;
          setIsLongPressActive(true);
        }
      }, threshold);
    },
    [onLongPress, threshold]
  );

  const move = useCallback(
    (e: LongPressEvent) => {
      if (!isPressed.current || !startPos.current) return;

      const currentPos = getEventPos(e);
      const dist = Math.sqrt(
        Math.pow(currentPos.x - startPos.current.x, 2) +
        Math.pow(currentPos.y - startPos.current.y, 2)
      );

      if (dist > MOVE_THRESHOLD) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        isPressed.current = false;
        setIsLongPressActive(false);
      }
    },
    []
  );

  const stop = useCallback(
    (e: LongPressEvent) => {
      if ('persist' in e) {
        e.persist();
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      
      if (isPressed.current && !isLongPressTriggered.current && onClick) {
        onClick(e);
      }
      
      isPressed.current = false;
      setIsLongPressActive(false);
      startPos.current = null;
    },
    [onClick]
  );

  const cancel = useCallback(
    () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      isPressed.current = false;
      setIsLongPressActive(false);
      startPos.current = null;
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (!timerRef.current && !isPressed.current) {
          start(e);
        }
      }
    },
    [start]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        stop(e);
      }
    },
    [stop]
  );

  return {
    onMouseDown: start,
    onMouseMove: move,
    onMouseUp: stop,
    onMouseLeave: cancel,
    onTouchStart: start,
    onTouchMove: move,
    onTouchEnd: stop,
    onTouchCancel: cancel,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    className: isLongPressActive ? 'scale-95' : '',
  };
};
