import { useEffect } from 'react';

type OrientationType = 'portrait' | 'landscape' | 'any';

/**
 * Hook to manage device orientation.
 * Useful for locking orientation on mobile devices.
 */
export const useOrientation = (orientation: OrientationType) => {
  useEffect(() => {
    const lockOrientation = async () => {
      if (!('screen' in window) || !('orientation' in window.screen)) return;

        try {
          if (orientation === 'any') {
            if (window.screen.orientation.unlock) {
              window.screen.orientation.unlock();
            }
          } else {
            // Check if lock is supported
            const screenOrientation = window.screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
            if (screenOrientation.lock) {
              await screenOrientation.lock(`${orientation}-primary`).catch(async () => {
                // Fallback for some browsers that need different strings
                if (screenOrientation.lock) {
                  return screenOrientation.lock(orientation);
                }
              });
            }
          }
        } catch (error) {
        console.warn('Orientation lock failed:', error);
      }
    };

    lockOrientation();

    // Clean up: unlock on unmount if requested
    return () => {
      // Typically we don't want to unlock immediately if navigating between pages 
      // that both want specific locks, but for Player -> App transition it's good.
    };
  }, [orientation]);
};
