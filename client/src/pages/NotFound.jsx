import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 text-center">
      <Compass className="h-14 w-14 text-navy-300" />
      <h1 className="mt-6 text-4xl font-extrabold text-navy-900">404</h1>
      <p className="mt-2 text-navy-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
      >
        Back to Home
      </Link>
    </div>
  );
}
