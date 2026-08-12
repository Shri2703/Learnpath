import mongoose from 'mongoose';
import { COURSE_LEVELS, COURSE_CATEGORIES, COURSE_LANGUAGES } from '../constants/index.js';

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      maxlength: [300, 'Short description cannot exceed 300 characters'],
    },
    thumbnail: {
      type: String,
      required: [true, 'Thumbnail is required'],
    },
    category: {
      type: String,
      required: true,
      enum: COURSE_CATEGORIES,
    },
    level: {
      type: String,
      required: true,
      enum: COURSE_LEVELS,
      default: 'BEGINNER',
    },
    language: {
      type: String,
      required: true,
      enum: COURSE_LANGUAGES,
      default: 'English',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      required: [true, 'Original price is required'],
      min: [0, 'Original price cannot be negative'],
    },
    instructor: {
      name: { type: String, required: true },
      bio: { type: String, default: '' },
      avatar: { type: String, default: '' },
    },
    learningObjectives: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    duration: {
      type: Number, // total minutes
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
    studentsCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

courseSchema.index({ title: 'text', shortDescription: 'text' });
courseSchema.index({ category: 1, level: 1, isPublished: 1 });
courseSchema.index({ price: 1 });

courseSchema.virtual('discountPercent').get(function discountPercent() {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

export const Course = mongoose.model('Course', courseSchema);
