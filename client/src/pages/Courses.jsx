import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { courseService } from '../services/course.service.js';
import { CourseCard } from '../components/course/CourseCard.jsx';
import { CourseGridSkeleton } from '../components/common/Skeleton.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { COURSE_CATEGORIES, COURSE_LEVELS } from '../constants/index.js';
import { extractErrorMessage } from '../services/api.js';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const gridContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const gridItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
};

export function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [data, setData] = useState({ items: [], pagination: { page: 1, totalPages: 1 } });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const filters = useMemo(
    () => ({
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      level: searchParams.get('level') || undefined,
      minPrice: searchParams.get('minPrice') || undefined,
      maxPrice: searchParams.get('maxPrice') || undefined,
      rating: searchParams.get('rating') || undefined,
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page')) || 1,
      limit: 9,
    }),
    [searchParams]
  );

  useEffect(() => {
    if (debouncedSearch === (searchParams.get('search') || '')) return;
    updateParam('search', debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    courseService
      .list(filters)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  }

  function clearFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  const { items, pagination } = data;

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy-900">All Courses</h1>
        <p className="mt-1 text-navy-500">Browse our full catalog and find your next skill to master.</p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Filters sidebar */}
        <aside className={`lg:w-64 lg:shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="sticky top-20 space-y-6 rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-navy-400">
                Category
              </label>
              <div className="space-y-1.5">
                <FilterOption
                  active={!filters.category}
                  label="All Categories"
                  onClick={() => updateParam('category', '')}
                />
                {COURSE_CATEGORIES.map((cat) => (
                  <FilterOption
                    key={cat}
                    active={filters.category === cat}
                    label={cat}
                    onClick={() => updateParam('category', cat)}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-navy-400">
                Level
              </label>
              <div className="space-y-1.5">
                <FilterOption active={!filters.level} label="All Levels" onClick={() => updateParam('level', '')} />
                {COURSE_LEVELS.map((lvl) => (
                  <FilterOption
                    key={lvl}
                    active={filters.level === lvl}
                    label={lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                    onClick={() => updateParam('level', lvl)}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-navy-400">
                Max Price
              </label>
              <input
                type="range"
                min="0"
                max="10000"
                step="500"
                value={filters.maxPrice || 10000}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full accent-accent-600"
              />
              <p className="mt-1 text-xs text-navy-500">
                Up to ₹{Number(filters.maxPrice || 10000).toLocaleString()}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-navy-400">
                Minimum Rating
              </label>
              <div className="flex gap-1.5">
                {[4, 4.5].map((r) => (
                  <FilterOption
                    key={r}
                    active={filters.rating === String(r)}
                    label={`${r}+`}
                    onClick={() => updateParam('rating', String(r))}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="w-full rounded-lg border border-navy-200 py-2 text-sm font-medium text-navy-600 transition hover:bg-navy-50"
            >
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search courses..."
                className="w-full rounded-lg border border-navy-200 py-2.5 pl-9 pr-3 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((s) => !s)}
                className="flex items-center gap-1.5 rounded-lg border border-navy-200 px-3 py-2.5 text-sm font-medium text-navy-600 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <select
                value={filters.sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="rounded-lg border border-navy-200 py-2.5 px-3 text-sm focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <CourseGridSkeleton count={9} />
          ) : error ? (
            <ErrorState description={error} onRetry={() => setSearchParams(new URLSearchParams(searchParams))} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No courses found"
              description="Try adjusting your filters or search terms."
              action={
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <motion.div
                key={`${filters.page}-${filters.sort}-${filters.category ?? ''}`}
                variants={gridContainer}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
              >
                {items.map((course) => (
                  <motion.div key={course._id} variants={gridItem}>
                    <CourseCard course={course} />
                  </motion.div>
                ))}
              </motion.div>

              {pagination.totalPages > 1 ? (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateParam('page', String(pagination.page - 1))}
                    className="flex items-center gap-1 rounded-lg border border-navy-200 px-3 py-2 text-sm font-medium text-navy-600 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  <span className="text-sm text-navy-500">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => updateParam('page', String(pagination.page + 1))}
                    className="flex items-center gap-1 rounded-lg border border-navy-200 px-3 py-2 text-sm font-medium text-navy-600 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterOption({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition ${
        active ? 'bg-accent-50 font-medium text-accent-700' : 'text-navy-600 hover:bg-navy-50'
      }`}
    >
      {label}
    </button>
  );
}
