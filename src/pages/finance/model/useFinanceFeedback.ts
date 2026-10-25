import { useState, useRef, useEffect } from 'react';
export function useFinanceFeedback() {
  const [toast, setToast] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function flash(message: string) {
    if (timer.current) clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(''), 6000);
  }
  function clearError() {
    setError('');
  }
  return {
    toast,
    setToast,
    error,
    setError,
    notice,
    setNotice,
    flash,
    clearError,
  };
}
