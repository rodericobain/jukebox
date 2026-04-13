'use client';

import { useEffect, useState } from 'react';

const IDLE_EVENTS = ['mousemove', 'touchstart', 'touchmove', 'keydown', 'scroll'];

export const useIdle = (timeoutMs = 45000) => {
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const reset = () => {
      setIsIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIsIdle(true), timeoutMs);
    };

    reset();
    IDLE_EVENTS.forEach((eventName) => window.addEventListener(eventName, reset, { passive: true }));

    return () => {
      clearTimeout(timer);
      IDLE_EVENTS.forEach((eventName) => window.removeEventListener(eventName, reset));
    };
  }, [timeoutMs]);

  return isIdle;
};
