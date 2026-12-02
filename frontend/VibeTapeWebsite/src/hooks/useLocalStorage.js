import { useEffect, useState } from 'react';

// Stan trwały w localStorage; bezpieczny, gdy pamięć jest zablokowana.
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* brak dostępu do pamięci - stan żyje tylko w sesji */
    }
  }, [key, value]);

  return [value, setValue];
}
