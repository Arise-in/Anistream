import { useEffect } from 'react';

interface TVNavigationOptions {
  enabled?: boolean;
  onBack?: () => void;
  onEnter?: () => void;
}

/**
 * Focuses the first focusable element on the page, with priority for main content
 */
export const focusFirstElement = (containerSelector?: string) => {
  const container = containerSelector ? document.querySelector(containerSelector) : document;
  
  const getFocusables = (root: Document | Element) => {
    return Array.from(
      root.querySelectorAll(
        'button, a, input, [tabindex]:not([tabindex="-1"]), [role="button"], .tv-focusable'
      )
    ).filter((el) => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && 
             window.getComputedStyle(el).visibility !== 'hidden' &&
             window.getComputedStyle(el).display !== 'none';
    }) as HTMLElement[];
  };

  let focusableElements = getFocusables(container || document);

  // If no container specific focus, prioritize main content over header
  if (!containerSelector) {
    const mainContent = document.querySelector('main');
    if (mainContent) {
      const mainFocusables = getFocusables(mainContent);
      if (mainFocusables.length > 0) {
        focusableElements = mainFocusables;
      }
    }
  }

  if (focusableElements.length > 0) {
    focusableElements[0].focus({ preventScroll: true });
  }
};

/**
 * Hook to enable D-pad navigation for Android TV and other directional input devices.
 */
  export const useTVNavigation = (options: TVNavigationOptions = { enabled: true }) => {
    const { enabled = true, onBack, onEnter } = options;

    useEffect(() => {
      if (!enabled) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        const { key } = e;
        
        // Handle Back/Escape
        if (key === 'Escape' || key === 'Backspace' || key === 'GoBack') {
          if (onBack) {
            e.preventDefault();
            onBack();
            return;
          }
        }

        // Handle Enter
        if (key === 'Enter') {
          if (onEnter) {
            e.preventDefault();
            onEnter();
            return;
          }
        }


      const directionalKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      
      if (!directionalKeys.includes(key)) return;

      // Allow default behavior for inputs if not using arrows (though arrows might still be used to move cursor)
      if (document.activeElement instanceof HTMLInputElement && 
          (key === 'ArrowLeft' || key === 'ArrowRight')) {
        return;
      }

      e.preventDefault();

      const currentFocus = document.activeElement as HTMLElement;
      const focusableElements = Array.from(
        document.querySelectorAll(
          'button, a, input, [tabindex]:not([tabindex="-1"]), [role="button"], .tv-focusable'
        )
      ).filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && 
               window.getComputedStyle(el).visibility !== 'hidden' &&
               window.getComputedStyle(el).display !== 'none';
      }) as HTMLElement[];

      if (focusableElements.length === 0) return;

      if (!currentFocus || currentFocus === document.body) {
        focusableElements[0].focus({ preventScroll: true });
        return;
      }

        const currentRect = currentFocus.getBoundingClientRect();
        const currentCenter = {
          x: currentRect.left + currentRect.width / 2,
          y: currentRect.top + currentRect.height / 2,
        };

        let bestElement: HTMLElement | null = null;
        let minDistance = Infinity;

        focusableElements.forEach((el) => {
          if (el === currentFocus) return;

          const rect = el.getBoundingClientRect();
          const center = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          };

          const dx = center.x - currentCenter.x;
          const dy = center.y - currentCenter.y;

          let isCorrectDirection = false;
          let distance = 0;

        // Spatial navigation logic with directional preference
        switch (key) {
          case 'ArrowUp':
            isCorrectDirection = dy < -2;
            distance = Math.sqrt(Math.pow(dx * 4, 2) + Math.pow(dy, 2)); // Heavy penalty for lateral movement when moving up/down
            break;
          case 'ArrowDown':
            isCorrectDirection = dy > 2;
            distance = Math.sqrt(Math.pow(dx * 4, 2) + Math.pow(dy, 2));
            break;
          case 'ArrowLeft':
            isCorrectDirection = dx < -2;
            distance = Math.sqrt(Math.pow(dx, 2) + Math.pow(dy * 4, 2)); // Heavy penalty for vertical movement when moving left/right
            break;
          case 'ArrowRight':
            isCorrectDirection = dx > 2;
            distance = Math.sqrt(Math.pow(dx, 2) + Math.pow(dy * 4, 2));
            break;
        }

        if (isCorrectDirection && distance < minDistance) {
          minDistance = distance;
          bestElement = el;
        }
      });

        if (bestElement) {
          const el = bestElement as HTMLElement;
          el.focus({ preventScroll: true });
          
          // Add a visible focus ring for TV navigation
          document.querySelectorAll('.tv-focused').forEach(e => e.classList.remove('tv-focused'));
          el.classList.add('tv-focused');

          // Smoothly scroll the element into view with a better vertical alignment
          const rect = el.getBoundingClientRect();
          const isInViewport = (
            rect.top >= 100 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) - 100
          );

          if (!isInViewport) {
            el.scrollIntoView({ 
              behavior: 'smooth', 
              block: key === 'ArrowUp' || key === 'ArrowDown' ? 'center' : 'nearest',
              inline: 'nearest'
            });
          }
        } else {
        // If no element found in direction, and we are in an input, maybe it's the edge of the input?
        // Let's not prevent default if we couldn't find a target
        return;
      }
    };


      // Handle focus loss (e.g. when focused element is removed from DOM by Virtuoso)
      const handleFocusOut = (e: FocusEvent) => {
        if (!e.relatedTarget) {
          // Focus was lost to body or nothing
          setTimeout(() => {
            if (!document.activeElement || document.activeElement === document.body) {
              focusFirstElement();
            }
          }, 100);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('focusout', handleFocusOut);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('focusout', handleFocusOut);
      };
    }, [enabled, onBack, onEnter]);
  };


