import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, GraduationCap, IndianRupee } from 'lucide-react';
import { adminService } from '../../services/admin.service.js';
import { Loader } from '../../components/common/Loader.jsx';
import { ErrorState } from '../../components/common/ErrorState.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';
import { extractErrorMessage } from '../../services/api.js';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setIsLoading(true);
    setError(null);
    adminService
      .dashboard()
      .then(setStats)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, []);

  if (isLoading) return <Loader fullScreen={false} />;
  if (error) return <ErrorState description={error} onRetry={load} />;

  const cards = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, tone: 'accent' },
    { label: 'Total Courses', value: stats.totalCourses, icon: BookOpen, tone: 'emerald' },
    { label: 'Total Enrollments', value: stats.totalEnrollments, icon: GraduationCap, tone: 'amber' },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: IndianRupee, tone: 'navy' },
  ];

  const statTones = {
    accent: 'bg-accent-50 text-accent-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    navy: 'bg-navy-900 text-white',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
      <p className="mt-1 text-navy-500">Overview of your platform&apos;s performance.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="group rounded-2xl border border-navy-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${statTones[tone]}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-navy-900">{value}</p>
            <p className="text-xs text-navy-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
          <h2 className="text-sm font-semibold text-navy-900">Recent Payments</h2>
          <div className="mt-4 space-y-3">
            {stats.recentPayments.length === 0 ? (
              <p className="text-sm text-navy-400">No payments yet.</p>
            ) : (
              stats.recentPayments.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-navy-800">{p.student?.name}</p>
                    <p className="text-xs text-navy-400">{p.course?.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-navy-900">{formatCurrency(p.amount / 100)}</p>
                    <p className="text-xs text-navy-400">{formatDate(p.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link to="/admin/payments" className="mt-4 inline-block text-xs font-semibold text-accent-600">
            View all payments →
          </Link>
        </div>

        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
          <h2 className="text-sm font-semibold text-navy-900">Recent Students</h2>
          <div className="mt-4 space-y-3">
            {stats.recentStudents.length === 0 ? (
              <p className="text-sm text-navy-400">No students yet.</p>
            ) : (
              stats.recentStudents.map((s) => (
                <div key={s._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-navy-800">{s.name}</p>
                    <p className="text-xs text-navy-400">{s.email}</p>
                  </div>
                  <p className="text-xs text-navy-400">{formatDate(s.createdAt)}</p>
                </div>
              ))
            )}
          </div>
          <Link to="/admin/students" className="mt-4 inline-block text-xs font-semibold text-accent-600">
            View all students →
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-navy-900">Popular Courses</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.popularCourses.map((c) => (
            <div key={c._id} className="rounded-xl border border-navy-100 p-3">
              <img src={c.thumbnail} alt={c.title} className="aspect-video w-full rounded-lg object-cover" />
              <p className="mt-2 line-clamp-2 text-xs font-medium text-navy-800">{c.title}</p>
              <p className="text-xs text-navy-400">{c.studentsCount} students</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
