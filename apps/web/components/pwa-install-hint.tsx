'use client';

import { useMemo } from 'react';

const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

export const PwaInstallHint = () => {
  const shouldShow = useMemo(() => {
    if (typeof window === 'undefined') {
      return false;
    }

    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    return isIOS() && !standalone;
  }, []);

  if (!shouldShow) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-amber-200/30 bg-black/35 px-4 py-3 text-xs text-amber-50/80 backdrop-blur">
      Instalar en iPad: Safari → Compartir → <strong>Añadir a pantalla de inicio</strong>.
    </div>
  );
};
