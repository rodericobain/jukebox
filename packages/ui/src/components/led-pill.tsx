import { cn } from '../lib';

type LedPillProps = {
  label: string;
  active?: boolean;
  className?: string;
};

export const LedPill = ({ label, active = false, className }: LedPillProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs tracking-wide',
      active
        ? 'border-emerald-200/70 bg-emerald-400/20 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.35)]'
        : 'border-amber-100/20 bg-black/20 text-amber-100/70',
      className
    )}
  >
    <i
      className={cn(
        'h-2.5 w-2.5 rounded-full',
        active ? 'bg-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : 'bg-amber-200/40'
      )}
    />
    {label}
  </span>
);
