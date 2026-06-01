import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/**
 * Minimal state hook backed by the versioned helpers in lib/storage.
 * Loading and persistence stay in one place so migrations are not scattered.
 */
export function useLocalStorage<T>(
  load: () => T,
  persist: (value: T) => void,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(load);
  const stablePersist = useCallback(persist, [persist]);

  useEffect(() => {
    stablePersist(value);
  }, [stablePersist, value]);

  return [value, setValue];
}
