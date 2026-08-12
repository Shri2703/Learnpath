export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  STUDENT: 'STUDENT',
});

export const COURSE_CATEGORIES = [
  'Web Development',
  'AI & Machine Learning',
  'Data Science',
  'Cloud & DevOps',
  'UI/UX',
  'Business',
];

export const COURSE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export const COURSE_LANGUAGES = ['English', 'Hindi', 'Tamil', 'Spanish', 'Other'];

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
