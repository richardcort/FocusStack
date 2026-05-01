import { useState, useEffect } from 'react';

/**
 * Custom hook to safely extract data from Zustand store
 * preventing Next.js Hydration Mismatch errors.
 * 
 * It ensures the store's state is only returned after the 
 * component has mounted on the client-side.
 */
export function useStore<T, F>(
  store: (callback: (state: T) => unknown) => unknown,
  callback: (state: T) => F
): F | undefined {
  const result = store(callback) as F;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted ? result : undefined;
}
