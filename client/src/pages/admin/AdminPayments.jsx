import { useEffect, useState } from 'react';
import { adminService } from '../../services/admin.service.js';
import { Loader } from '../../components/common/Loader.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { extractErrorMessage } from '../../services/api.js';

const statusVariant = {
  SUCCESS: 'success',
  CREATED: 'neutral',
  PENDING: 'warning',
  FAILED: 'danger',
  REFUNDED: 'accent',
};

export function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  function load() {
    setIsLoading(true);
    setError(null);
    adminService
      .payments({ status: statusFilter || undefined, limit: 50 })
      .then((res) => setPayments(res.items))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, [statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Payments</h1>
          <p className="mt-1 text-navy-500">All Razorpay transactions processed on the platform.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-navy-200 px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {Object.keys(statusVariant).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : error ? (
          <ErrorState description={error} onRetry={load} />
        ) : payments.length === 0 ? (
          <EmptyState title="No payments found" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-navy-100 bg-navy-50/60 text-xs uppercase tracking-wide text-navy-400">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy-800">{p.student?.name}</p>
                      <p className="text-xs text-navy-400">{p.student?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-navy-600">{p.course?.title}</td>
                    <td className="px-4 py-3 font-medium text-navy-800">{formatCurrency(p.amount / 100)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-navy-500">{p.razorpayOrderId}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[p.status] || 'neutral'}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-navy-500">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
