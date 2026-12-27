import { useEffect, useState } from 'react';

export interface KeyboardViewport {
  /** Visible height above the on-screen keyboard, in px. */
  height: number;
  /** How far the browser has panned the page down to reveal the input, in px. */
  top: number;
  isPortrait: boolean;
}

const MIN_KEYBOARD_HEIGHT = 120;
const SHORT_SCREEN = 520;

/**
 * Describes the space left above the on-screen keyboard, or null when there is plenty of room.
 * Mobile keyboards cover the page without changing dvh, so CSS alone can't tell they are open.
 */
export const useKeyboardViewport = (): KeyboardViewport | null => {
  const [viewport, setViewport] = useState<KeyboardViewport | null>(null);

  useEffect(() => {
    const visual = window.visualViewport;
    if (!visual) return;

    const update = () => {
      const isTyping = document.activeElement instanceof HTMLInputElement;
      const isPinchZoomed = visual.scale > 1.01;
      const pageHeight = document.documentElement.clientHeight;
      // Tapping a button blurs the input while the keyboard is still up, so don't rely on focus here.
      const isKeyboardOpen = visual.height < pageHeight - MIN_KEYBOARD_HEIGHT;
      const isTypingOnShortScreen = isTyping && visual.height < SHORT_SCREEN;
      if (isPinchZoomed || !(isKeyboardOpen || isTypingOnShortScreen)) {
        setViewport(null);
        return;
      }
      const next = {
        height: Math.round(visual.height),
        top: Math.round(visual.offsetTop),
        isPortrait: window.matchMedia('(orientation: portrait)').matches,
      };
      setViewport(prev =>
        prev && prev.height === next.height && prev.top === next.top && prev.isPortrait === next.isPortrait ? prev : next
      );
    };

    // On focusout, activeElement is only updated after the event.
    const updateSoon = () => setTimeout(update, 0);

    update();
    visual.addEventListener('resize', update);
    visual.addEventListener('scroll', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', updateSoon);
    return () => {
      visual.removeEventListener('resize', update);
      visual.removeEventListener('scroll', update);
      document.removeEventListener('focusin', update);
      document.removeEventListener('focusout', updateSoon);
    };
  }, []);

  return viewport;
};
