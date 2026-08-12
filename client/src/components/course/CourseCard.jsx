import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { RatingStars } from '../common/RatingStars.jsx';
import { Badge } from '../common/Badge.jsx';
import { formatCurrency, formatDuration } from '../../utils/formatters.js';

export function CourseCard({ course }) {
  const discount = course.discountPercent || 0;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card transition-shadow duration-300 hover:border-accent-100 hover:shadow-card-hover"
    >
      <Link to={`/courses/${course.slug || course._id}`} className="block">
        <div className="relative aspect-video w-full overflow-hidden bg-navy-100">
          <img
            src={course.thumbnail}
            alt={course.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          {discount > 0 ? (
            <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow-soft">
              {discount}% OFF
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge variant="accent" className="w-fit">
          {course.category}
        </Badge>

        <Link to={`/courses/${course.slug || course._id}`}>
          <h3 className="line-clamp-2 text-base font-semibold text-navy-900 transition-colors group-hover:text-accent-600">
            {course.title}
          </h3>
        </Link>

        <p className="text-sm text-navy-500">{course.instructor?.name}</p>

        <RatingStars rating={course.rating || 0} count={course.ratingCount} />

        <div className="mt-1 flex items-center gap-4 text-xs text-navy-500">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {(course.studentsCount || 0).toLocaleString()} students
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(course.duration)}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-navy-900">{formatCurrency(course.price)}</span>
            {course.originalPrice > course.price ? (
              <span className="text-sm text-navy-400 line-through">{formatCurrency(course.originalPrice)}</span>
            ) : null}
          </div>
        </div>

        <Link
          to={`/courses/${course.slug || course._id}`}
          className="group/btn mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-navy-800"
        >
          View Course
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </motion.div>
  );
}
