import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, Menu, X, LayoutDashboard, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../../hooks/useAuth.js';
import { ROLES } from '../../constants/index.js';

const navLinkClass = ({ isActive }) =>
  `relative text-sm font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:rounded-full after:bg-accent-500 after:transition-all ${
    isActive ? 'text-navy-900 after:w-full' : 'text-navy-600 after:w-0 hover:text-navy-900 hover:after:w-full'
  }`;

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch {
      toast.error('Failed to log out');
    }
  };

  return (
    <header
      className={clsx(
        'sticky top-0 z-40 border-b bg-white/85 backdrop-blur-md transition-shadow duration-300',
        scrolled ? 'border-navy-100 shadow-soft' : 'border-transparent'
      )}
    >
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 text-white shadow-soft transition-transform duration-300 group-hover:-rotate-6">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-navy-900">LearnPath</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/courses" className={navLinkClass}>
            Courses
          </NavLink>
          {user?.role === ROLES.STUDENT ? (
            <NavLink to="/dashboard" className={navLinkClass}>
              My Learning
            </NavLink>
          ) : null}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link to="/login" className="text-sm font-medium text-navy-600 hover:text-navy-900">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-card"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              {user.role === ROLES.STUDENT ? (
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-900"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 text-sm font-medium text-navy-600 hover:text-navy-900"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <span className="flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1.5 text-sm font-medium text-navy-700">
                <User className="h-3.5 w-3.5" />
                {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-navy-200 px-3 py-1.5 text-sm font-medium text-navy-600 transition hover:bg-navy-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-navy-700 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-navy-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <NavLink to="/" className={navLinkClass} end onClick={() => setOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/courses" className={navLinkClass} onClick={() => setOpen(false)}>
              Courses
            </NavLink>
            {user?.role === ROLES.STUDENT ? (
              <NavLink to="/dashboard" className={navLinkClass} onClick={() => setOpen(false)}>
                My Learning
              </NavLink>
            ) : null}
            {user?.role === ROLES.ADMIN ? (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setOpen(false)}>
                Admin
              </NavLink>
            ) : null}
            <hr className="border-navy-100" />
            {!user ? (
              <div className="flex flex-col gap-3">
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-navy-700">
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-1.5 text-sm font-medium text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
