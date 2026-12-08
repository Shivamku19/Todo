import { useEffect } from 'react';

/**
 * Invokes `onEscape` when the Escape key is pressed while `isActive` is true.
 * @param {boolean} isActive
 * @param {Function} onEscape
 */
export function useEscapeKey(isActive, onEscape) {
  useEffect(() => {
    if (!isActive || typeof onEscape !== 'function') return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onEscape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onEscape]);
}
