import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Code2,
  Cloud,
  Palette,
  BarChart3,
  Briefcase,
  BrainCircuit,
  ShieldCheck,
  Infinity as InfinityIcon,
  Users as UsersIcon,
  Sparkles,
  Star,
} from 'lucide-react';
import { courseService } from '../services/course.service.js';
import { CourseCard } from '../components/course/CourseCard.jsx';
import { CourseGridSkeleton } from '../components/common/Skeleton.jsx';

const gridContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const gridItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

const trustStats = [
  { value: '50k+', label: 'Active learners' },
  { value: '120+', label: 'Expert-led courses' },
  { value: '4.8', label: 'Average rating', icon: Star },
];

const categories = [
  { name: 'Web Development', icon: Code2 },
  { name: 'AI & Machine Learning', icon: BrainCircuit },
  { name: 'Data Science', icon: BarChart3 },
  { name: 'Cloud & DevOps', icon: Cloud },
  { name: 'UI/UX', icon: Palette },
  { name: 'Business', icon: Briefcase },
];

const perks = [
  {
    icon: BadgeCheck,
    title: 'Expert Instructors',
    description: 'Learn from industry professionals who build real products every day.',
  },
  {
    icon: Code2,
    title: 'Practical Projects',
    description: 'Every course is built around hands-on projects, not just theory.',
  },
  {
    icon: InfinityIcon,
    title: 'Lifetime Access',
    description: 'Buy once, learn at your own pace, forever — including future updates.',
  },
  {
    icon: UsersIcon,
    title: 'Certificates',
    description: 'Earn a certificate of completion to showcase your new skills.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    description: 'Checkout safely with Razorpay-powered, fully verified transactions.',
  },
];

export function Home() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    courseService
      .list({ sort: 'popular', limit: 6 })
      .then((res) => {
        if (active) setCourses(res.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-mesh-hero bg-gradient-to-b from-navy-50 via-white to-white">
        <div
          className="pointer-events-none absolute -top-24 right-[-8%] h-72 w-72 rounded-full bg-accent-200/30 blur-3xl animate-float"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 left-[-6%] h-64 w-64 rounded-full bg-navy-200/40 blur-3xl animate-float"
          style={{ animationDelay: '1.5s' }}
          aria-hidden="true"
        />

        <div className="container-page relative grid grid-cols-1 items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700 ring-1 ring-inset ring-accent-100">
              <Sparkles className="h-3.5 w-3.5" />
              Trusted by 50,000+ learners
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-950 sm:text-5xl">
              Learn Skills That{' '}
              <span className="bg-gradient-to-r from-accent-600 to-accent-400 bg-clip-text text-transparent">
                Move Your Career
              </span>{' '}
              Forward
            </h1>
            <p className="mt-5 max-w-xl text-lg text-navy-500">
              Practical, project-based courses in web development, data science, cloud, and design —
              taught by industry experts and built for real-world results.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/courses"
                className="group inline-flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-glow-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-800"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg border border-navy-200 bg-white px-6 py-3 text-sm font-semibold text-navy-800 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-navy-300 hover:bg-navy-50"
              >
                Start Learning
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-navy-100 pt-6">
              {trustStats.map(({ value, label, icon: Icon }) => (
                <div key={label}>
                  <p className="flex items-center gap-1.5 text-2xl font-extrabold text-navy-900">
                    {Icon ? <Icon className="h-5 w-5 fill-amber-400 text-amber-400" /> : null}
                    {value}
                  </p>
                  <p className="text-xs text-navy-500">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-6 -z-10 rounded-full bg-accent-100/60 blur-3xl" />
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 rounded-2xl border border-navy-100 bg-white p-6 shadow-elevated transition-transform duration-500 hover:-translate-y-1">
                <p className="text-sm font-semibold text-navy-800">Full Stack MERN Development</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-navy-100">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-accent-500 to-accent-400" />
                </div>
                <p className="mt-2 text-xs text-navy-400">75% complete · 12 lessons left</p>
              </div>
              <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card transition-transform duration-500 hover:-translate-y-1">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50">
                  <BadgeCheck className="h-5 w-5 text-emerald-500" />
                </span>
                <p className="mt-3 text-sm font-semibold text-navy-800">Certified</p>
                <p className="text-xs text-navy-400">On completion</p>
              </div>
              <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card transition-transform duration-500 hover:-translate-y-1">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50">
                  <UsersIcon className="h-5 w-5 text-accent-500" />
                </span>
                <p className="mt-3 text-sm font-semibold text-navy-800">50k+ Students</p>
                <p className="text-xs text-navy-400">Learning today</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="container-page py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Featured Courses</h2>
            <p className="mt-1 text-navy-500">Hand-picked courses to get you started</p>
          </div>
          <Link to="/courses" className="hidden text-sm font-semibold text-accent-600 hover:text-accent-700 sm:block">
            View all courses →
          </Link>
        </div>

        {isLoading ? (
          <CourseGridSkeleton count={6} />
        ) : (
          <motion.div
            variants={gridContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {courses.map((course) => (
              <motion.div key={course._id} variants={gridItem}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-navy-50 py-16">
        <div className="container-page">
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Explore Categories</h2>
          <motion.div
            variants={gridContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            {categories.map(({ name, icon: Icon }) => (
              <motion.div key={name} variants={gridItem}>
                <Link
                  to={`/courses?category=${encodeURIComponent(name)}`}
                  className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-navy-100 bg-white p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-200 hover:shadow-card-hover"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-600 transition-colors duration-300 group-hover:bg-accent-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-navy-700">{name}</span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Learn With Us */}
      <section className="container-page py-16">
        <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">Why Learn With Us</h2>
        <motion.div
          variants={gridContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5"
        >
          {perks.map(({ icon: Icon, title, description }) => (
            <motion.div
              key={title}
              variants={gridItem}
              className="group rounded-2xl border border-navy-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 text-white shadow-soft transition-transform duration-300 group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy-900">{title}</h3>
              <p className="mt-1 text-sm text-navy-500">{description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 to-navy-950 px-8 py-14 text-center sm:px-16">
          <div
            className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent-500/20 blur-3xl"
            aria-hidden="true"
          />
          <h2 className="relative text-2xl font-bold text-white sm:text-3xl">Start Learning Today</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-navy-300">
            Join thousands of learners building real skills with hands-on, expert-led courses.
          </p>
          <Link
            to="/courses"
            className="group relative mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-navy-900 shadow-elevated transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-100"
          >
            Browse Courses
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
