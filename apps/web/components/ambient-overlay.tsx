'use client';

export const AmbientOverlay = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[radial-gradient(circle_at_50%_38%,rgba(255,194,104,0.16),rgba(11,7,9,0.9)_65%)] backdrop-blur-[2px]">
      <div className="relative mx-6 max-w-xl rounded-[2.25rem] border border-amber-200/25 bg-black/35 px-10 py-12 text-center shadow-neon">
        <div className="mx-auto mb-4 h-24 w-24 animate-spinSlow rounded-full border border-amber-200/20 bg-[radial-gradient(circle,rgba(255,183,92,0.4)_0%,rgba(68,34,21,0.35)_62%,rgba(10,8,11,0.9)_100%)]" />
        <p className="font-display text-4xl tracking-[0.08em] text-amber-100">WURLITZER MODE</p>
        <p className="mt-2 text-base text-amber-100/70">Seleccione su canción</p>
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-amber-200/60">La rockola está lista</p>
      </div>
    </div>
  );
};
