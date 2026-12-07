import { useEffect, useState } from 'react';

/** A value that settles `delay` ms after the last change (search boxes). */
export function useDebounced<T>(value: T, delay = 400) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const handle = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay]);
  return settled;
}
