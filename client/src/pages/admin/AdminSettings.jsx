import { useAuth } from '../../hooks/useAuth.js';

export function AdminSettings() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Settings</h1>
      <p className="mt-1 text-navy-500">Your admin account details.</p>

      <div className="mt-6 max-w-lg rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Name</p>
            <p className="mt-1 text-navy-800">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Email</p>
            <p className="mt-1 text-navy-800">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Role</p>
            <p className="mt-1 text-navy-800">{user?.role}</p>
          </div>
        </div>
        <p className="mt-6 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          Profile editing and password change are not yet implemented in this MVP. Update credentials directly
          in the database or extend the API to add this functionality.
        </p>
      </div>
    </div>
  );
}
