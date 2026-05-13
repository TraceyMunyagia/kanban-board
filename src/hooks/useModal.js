import { useState, useCallback, useEffect } from 'react';

/**
 * useModal
 * Generic modal open/close/data state manager.
 */
export function useModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [data,   setData]   = useState(null);

  const open = useCallback((payload = null) => {
    setData(payload);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // delay clearing data so closing animation can finish
    setTimeout(() => setData(null), 300);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, close]);

  return { isOpen, data, open, close };
}
