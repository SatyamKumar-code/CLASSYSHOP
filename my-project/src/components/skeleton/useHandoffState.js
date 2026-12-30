import { useEffect, useState } from 'react';

/**
 * Tracks a loading -> ready transition so table rows or lists can play
 * a brief handoff reveal without wrapping invalid DOM elements.
 */
const useHandoffState = (loading, duration = 480) => {
  const [prevLoading, setPrevLoading] = useState(loading);
  const [isHandingOff, setIsHandingOff] = useState(false);

  if (loading !== prevLoading) {
    setPrevLoading(loading);
    if (loading) {
      setIsHandingOff(false);
    } else {
      setIsHandingOff(true);
    }
  }

  useEffect(() => {
    if (!isHandingOff) return;
    const timer = setTimeout(() => setIsHandingOff(false), duration);
    return () => clearTimeout(timer);
  }, [isHandingOff, duration]);

  return isHandingOff;
};

export default useHandoffState;
