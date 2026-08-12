import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import { loginSchema } from '../utils/validationSchemas.js';
import { extractErrorMessage } from '../services/api.js';

export function AdminLogin() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      await adminLogin(values);
      toast.success('Welcome back, admin');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-navy-900 p-8 shadow-card-hover">
        <div className="flex flex-col items-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-600 text-white">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white">Admin Login</h1>
          <p className="mt-1 text-sm text-navy-400">Restricted access for platform administrators</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-300">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full rounded-lg border border-white/10 bg-navy-800 px-3.5 py-2.5 text-sm text-white placeholder:text-navy-500 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
              placeholder="admin@example.com"
            />
            {errors.email ? <p className="mt-1 text-xs text-red-400">{errors.email.message}</p> : null}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-300">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full rounded-lg border border-white/10 bg-navy-800 px-3.5 py-2.5 text-sm text-white placeholder:text-navy-500 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
              placeholder="••••••••"
            />
            {errors.password ? <p className="mt-1 text-xs text-red-400">{errors.password.message}</p> : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-accent-600 py-3 text-sm font-semibold text-white transition hover:bg-accent-700 disabled:opacity-70"
          >
            {isSubmitting ? 'Logging in...' : 'Log in as Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
