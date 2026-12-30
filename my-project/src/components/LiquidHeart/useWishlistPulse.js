import { useEffect, useRef, useState } from 'react';

/**
 * Triggers a brief filled liquid-wave pulse whenever the user's wishlist count increases
 * after initial mount hydration.
 */
const useWishlistPulse = (wishlistCount = 0, duration = 1200) => {
  const [justLiked, setJustLiked] = useState(false);
  const prevCountRef = useRef(wishlistCount);
  const readyRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      readyRef.current = true;
    }, 1000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = wishlistCount;
    if (!readyRef.current || wishlistCount <= prev) return;

    const startTimer = setTimeout(() => setJustLiked(true), 0);
    const endTimer = setTimeout(() => setJustLiked(false), duration);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
  }, [wishlistCount, duration]);

  return justLiked;
};

export default useWishlistPulse;
