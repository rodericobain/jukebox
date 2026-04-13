import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../lib';

type BrassButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
};

export const BrassButton = ({ className, active = false, ...props }: BrassButtonProps) => (
  <button
    className={cn(
      'group relative inline-flex min-h-12 items-center justify-center rounded-2xl border px-5 py-2.5 text-sm font-semibold tracking-wide transition duration-300',
      'border-amber-100/30 text-amber-50 shadow-[inset_0_1px_0_rgba(255,227,172,0.34),0_8px_20px_rgba(0,0,0,0.28)]',
      'bg-[linear-gradient(180deg,#8f5f2b,#5c371d)] hover:brightness-110 active:scale-[0.98]',
      active && 'border-rose-300/80 text-rose-50 shadow-[inset_0_1px_0_rgba(255,227,172,0.5),0_0_26px_rgba(255,120,72,0.45)]',
      className
    )}
    {...props}
  />
);
