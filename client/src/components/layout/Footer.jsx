import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-navy-100 bg-navy-950 text-navy-300">
      <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-white">LearnPath</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-navy-400">
            Practical, project-based courses that help you build real skills and move your career forward.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/courses" className="hover:text-white">All Courses</Link></li>
            <li><Link to="/courses?category=Web+Development" className="hover:text-white">Web Development</Link></li>
            <li><Link to="/courses?category=Data+Science" className="hover:text-white">Data Science</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Company</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white">About</Link></li>
            <li><Link to="/" className="hover:text-white">Careers</Link></li>
            <li><Link to="/" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Account</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white">Log in</Link></li>
            <li><Link to="/register" className="hover:text-white">Sign up</Link></li>
            <li><Link to="/admin/login" className="hover:text-white">Admin login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-navy-500">
        © {new Date().getFullYear()} LearnPath. All rights reserved.
      </div>
    </footer>
  );
}
