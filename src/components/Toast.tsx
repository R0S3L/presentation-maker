import { useEffect, useState } from 'react';
import styles from './Toast.module.css';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
  onRetry?: () => void;
}

export function Toast({ message, type, onClose, onRetry }: ToastProps) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(onClose, type === 'error' ? 6000 : 3000);
    return () => window.clearTimeout(timer);
  }, [message, type, onClose, paused]);

  return (
    <div className={styles.toast} data-type={type} role={type === 'error' ? 'alert' : 'status'}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <span>{message}</span>
      {onRetry && <button type="button" onClick={onRetry}>Повторить</button>}
      <button type="button" aria-label="Закрыть уведомление" onClick={onClose}>×</button>
    </div>
  );
}
