import clsx from 'clsx';

export function ProgressBar({ value = 0, className = '', showLabel = false }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={clsx('w-full', className)}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100">
        <div
          className="h-full rounded-full bg-accent-500 transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel ? <p className="mt-1 text-xs font-medium text-navy-500">{clamped}% complete</p> : null}
    </div>
  );
}
