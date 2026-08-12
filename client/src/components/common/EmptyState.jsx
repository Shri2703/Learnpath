import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 py-16 text-center">
      <div className="rounded-full bg-white p-3 shadow-card">
        <Icon className="h-6 w-6 text-navy-400" />
      </div>
      <h3 className="text-base font-semibold text-navy-800">{title}</h3>
      {description ? <p className="max-w-sm text-sm text-navy-500">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
