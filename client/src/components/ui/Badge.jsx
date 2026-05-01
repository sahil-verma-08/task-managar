import { cn } from '../../lib/utils';

const toneClass = {
  gray: 'bg-muted text-muted-foreground',
  green: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  red: 'bg-red-500/12 text-red-700 dark:text-red-300',
  teal: 'bg-teal-500/12 text-teal-700 dark:text-teal-300'
};

export function Badge({ tone = 'gray', className, ...props }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', toneClass[tone], className)}
      {...props}
    />
  );
}
