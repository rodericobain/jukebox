import type { PropsWithChildren } from 'react';
import { cn } from '../lib';

type SectionTitleProps = PropsWithChildren<{
  subtitle?: string;
  className?: string;
}>;

export const SectionTitle = ({ subtitle, className, children }: SectionTitleProps) => (
  <header className={cn('space-y-1', className)}>
    <h2 className="font-display text-2xl tracking-[0.08em] text-amber-100">{children}</h2>
    {subtitle ? <p className="text-sm text-amber-100/70">{subtitle}</p> : null}
  </header>
);
