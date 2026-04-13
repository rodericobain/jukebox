import type { PropsWithChildren } from 'react';
import { cn } from '../lib';

type VintagePanelProps = PropsWithChildren<{
  className?: string;
  glow?: boolean;
}>;

export const VintagePanel = ({ className, glow = false, children }: VintagePanelProps) => {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-[2rem] border border-amber-200/20 bg-[linear-gradient(160deg,rgba(34,21,16,0.86),rgba(11,9,10,0.9))] shadow-[0_24px_70px_-40px_rgba(255,196,94,0.5)] backdrop-blur-md',
        'before:absolute before:inset-0 before:bg-[linear-gradient(120deg,rgba(255,225,167,0.04),rgba(255,225,167,0)_35%,rgba(255,225,167,0.02)_80%)] before:content-[\'\']',
        glow && 'after:absolute after:-left-6 after:top-6 after:h-28 after:w-28 after:rounded-full after:bg-amber-300/10 after:blur-2xl after:content-[\'\']',
        className
      )}
    >
      <div className="relative z-10">{children}</div>
    </section>
  );
};
