import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export function Loader({ fullScreen = false, label = 'Loading...', className = '' }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center gap-3 text-navy-400',
        fullScreen ? 'min-h-screen' : 'py-16',
        className
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-accent-500" />
      {label ? <p className="text-sm">{label}</p> : null}
    </div>
  );
}
