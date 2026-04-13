'use client';

import { useEffect } from 'react';

export const ServiceWorkerRegister = () => {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DISABLE_SW === 'true') {
      return;
    }

    if (!('serviceWorker' in navigator)) {
      return;
    }

    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('SW registration failed', error);
    });
  }, []);

  return null;
};
