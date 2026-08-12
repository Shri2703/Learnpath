import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Flame, ArrowRight } from 'lucide-react';
import { enrollmentService } from '../services/enrollment.service.js';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ProgressBar } from '../components/common/ProgressBar.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate } from '../utils/formatters.js';
import { extractErrorMessage } from '../services/api.js';

export function Dashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setIsLoading(true);
    setError(null);
    enrollmentService
      .listMine()
      .then(setEnrollments)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, []);

  if (isLoading) return <Loader fullScreen />;
  if (error) return <div className="container-page py-16"><ErrorState description={error} onRetry={load} /></div>;

  const completedCount = enrollments.filter((e) => e.completed).length;
  const inProgress = enrollments.filter((e) => !e.completed);
  const recent = [...enrollments].sort((a, b) => new Date(b.enrolledAt) - new Date(a.enrolledAt))[0];

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold text-navy-900">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
      <p className="mt-1 text-navy-500">Here&apos;s an overview of your learning progress.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={BookOpen} label="Enrolled Courses" value={enrollments.length} tone="accent" />
        <StatCard icon={Award} label="Courses Completed" value={completedCount} tone="emerald" />
        <StatCard icon={Flame} label="In Progress" value={inProgress.length} tone="amber" />
      </div>

      {recent ? (
        <div className="mt-10 rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Continue Learning</p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={recent.course.thumbnail}
                alt={recent.course.title}
                className="h-16 w-24 rounded-lg object-cover"
              />
              <div>
                <p className="font-semibold text-navy-900">{recent.course.title}</p>
                <div className="mt-2 w-48">
                  <ProgressBar value={recent.progress} showLabel />
                </div>
              </div>
            </div>
            <Link
              to={`/learn/${recent.course._id}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              Continue Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-10">
        <h2 className="text-lg font-bold text-navy-900">My Courses</h2>

        {enrollments.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No courses yet"
              description="Browse our catalog and enroll in your first course."
              action={
                <Link to="/courses" className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white">
                  Browse Courses
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((enrollment) => (
              <div key={enrollment._id} className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
                <img src={enrollment.course.thumbnail} alt={enrollment.course.title} className="aspect-video w-full object-cover" />
                <div className="p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold text-navy-900">{enrollment.course.title}</h3>
                  <p className="mt-1 text-xs text-navy-400">Enrolled {formatDate(enrollment.enrolledAt)}</p>
                  <div className="mt-3">
                    <ProgressBar value={enrollment.progress} showLabel />
                  </div>
                  <Link
                    to={`/learn/${enrollment.course._id}`}
                    className="mt-4 flex w-full items-center justify-center rounded-lg bg-navy-900 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    {enrollment.completed ? 'Review Course' : 'Continue Learning'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const STAT_TONES = {
  accent: 'bg-accent-50 text-accent-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
};

function StatCard({ icon: Icon, label, value, tone = 'accent' }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-navy-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="flex items-center gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${STAT_TONES[tone]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-2xl font-bold text-navy-900">{value}</p>
          <p className="text-xs text-navy-500">{label}</p>
        </div>
      </div>
    </div>
  );
}
