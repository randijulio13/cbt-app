import { useEffect, useCallback } from 'react';

interface AntiCheatOptions {
  enabled: boolean;
  onViolation: (type: 'tab_switch' | 'exit_fullscreen', metadata?: string) => void;
}

export function useAntiCheat({ enabled, onViolation }: AntiCheatOptions) {
  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === 'hidden') {
      onViolation('tab_switch', 'User switched tab or minimized window');
    }
  }, [onViolation]);

  const handleBlur = useCallback(() => {
    onViolation('tab_switch', 'Window lost focus');
  }, [onViolation]);

  const handleFullscreenChange = useCallback(() => {
    if (!document.fullscreenElement) {
      onViolation('exit_fullscreen', 'User exited fullscreen mode');
    }
  }, [onViolation]);

  const blockEvents = useCallback((e: Event) => {
    e.preventDefault();
  }, []);

  const blockKeys = useCallback((e: KeyboardEvent) => {
    // Block Ctrl+C, Ctrl+V, Ctrl+U, F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+S
    const isControlOrMeta = e.ctrlKey || e.metaKey;
    const isShift = e.shiftKey;

    if (
      (isControlOrMeta && (e.key === 'c' || e.key === 'v' || e.key === 'u' || e.key === 's')) ||
      (isControlOrMeta && isShift && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
      e.key === 'F12'
    ) {
      e.preventDefault();
      return false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Visibility & Blur
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    
    // Fullscreen
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    // Context menu, copy, paste
    document.addEventListener('contextmenu', blockEvents);
    document.addEventListener('copy', blockEvents);
    document.addEventListener('paste', blockEvents);
    document.addEventListener('keydown', blockKeys);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', blockEvents);
      document.removeEventListener('copy', blockEvents);
      document.removeEventListener('paste', blockEvents);
      document.removeEventListener('keydown', blockKeys);
    };
  }, [enabled, handleVisibilityChange, handleBlur, handleFullscreenChange, blockEvents, blockKeys]);

  const requestFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.error('Error attempting to enable full-screen mode:', err);
    }
  }, []);

  return { requestFullscreen };
}
