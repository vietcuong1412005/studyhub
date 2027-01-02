import { useEffect, useRef, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });
  /** Giá trị vừa nhận từ tab khác hoặc máy khác: không ghi ngược lại */
  const received = useRef<{ value: T } | null>(null);

  useEffect(() => {
    if (received.current && received.current.value === storedValue) return;
    received.current = null;
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, storedValue]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      try {
        const item = window.localStorage.getItem(key);
        if (!item) return;
        const value = JSON.parse(item) as T;
        received.current = { value };
        setStoredValue(value);
      } catch {
        // Dữ liệu hỏng thì giữ nguyên giá trị đang có
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  return [storedValue, setStoredValue] as const;
}
