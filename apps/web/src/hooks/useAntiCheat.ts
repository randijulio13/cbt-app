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

  const handleFullscreenChange = useCallback(() => {
    if (!document.fullscreenElement) {
      onViolation('exit_fullscreen', 'User exited fullscreen mode');
    }
  }, [onViolation]);

  const blockEvents = useCallback((e: Event) => {
    e.preventDefault();
  }, []);

  const blockKeys = useCallback((e: KeyboardEvent) => {
    // Block Ctrl+C, Ctrl+V, Ctrl+U, F12, Alt+Tab (Alt+Tab is hard to block but we can detect blur)
    if (
      (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'u' || e.key === 's')) ||
      e.key === 'F12'
    ) {
      e.preventDefault();
      return false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Visibility
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Fullscreen
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    // Context menu, copy, paste
    document.addEventListener('contextmenu', blockEvents);
    document.addEventListener('copy', blockEvents);
    document.addEventListener('paste', blockEvents);
    document.addEventListener('keydown', blockKeys);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', blockEvents);
      document.removeEventListener('copy', blockEvents);
      document.removeEventListener('paste', blockEvents);
      document.removeEventListener('keydown', blockKeys);
    };
  }, [enabled, handleVisibilityChange, handleFullscreenChange, blockEvents, blockKeys]);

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
