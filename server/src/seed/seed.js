import { connectDB } from '../config/db.js';
import { User, Course, Module, Lesson, Enrollment, Payment } from '../models/index.js';
import { ROLES } from '../constants/index.js';
import mongoose from 'mongoose';

function thumbnail(seed) {
  return `https://picsum.photos/seed/${seed}/640/360`;
}

// Real YouTube demo lectures used for each seeded course's lessons + thumbnail.
const YOUTUBE_VIDEOS = {
  'Full Stack MERN Development': '98BzS5Oz5E4',
  'React.js Masterclass': 'MHn66JJH5zs',
  'JavaScript from Beginner to Advanced': 'pN6jk0uUrD8',
};

function youtubeVideoUrl(courseTitle) {
  const id = YOUTUBE_VIDEOS[courseTitle];
  return id ? `https://youtu.be/${id}` : '';
}

function youtubeThumbnail(courseTitle) {
  const id = YOUTUBE_VIDEOS[courseTitle];
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : thumbnail(courseTitle);
}

const coursesData = [
  {
    title: 'Full Stack MERN Development',
    shortDescription: 'Build and deploy production-grade full-stack apps with MongoDB, Express, React and Node.js.',
    description:
      'This comprehensive course takes you from the fundamentals of the MERN stack to shipping a real production application. ' +
      'You will learn REST API design, authentication, database modeling, React state management, and deployment best practices ' +
      'while building a full project step by step.',
    thumbnail: youtubeThumbnail('Full Stack MERN Development'),
    category: 'Web Development',
    level: 'INTERMEDIATE',
    language: 'English',
    price: 4999,
    originalPrice: 8999,
    instructor: {
      name: 'Ananya Sharma',
      bio: 'Senior Full-Stack Engineer with 8+ years building SaaS products.',
      avatar: thumbnail('instructor-ananya'),
    },
    learningObjectives: [
      'Design REST APIs with Express and MongoDB',
      'Implement JWT authentication and role-based authorization',
      'Build responsive UIs with React and Tailwind CSS',
      'Handle file uploads, payments, and deployments',
      'Apply security best practices to production apps',
    ],
    requirements: ['Basic JavaScript knowledge', 'Familiarity with HTML/CSS', 'A code editor (VS Code recommended)'],
    modules: [
      {
        title: 'Getting Started with the MERN Stack',
        description: 'Environment setup and core concepts.',
        lessons: [
          { title: 'Course Introduction & Roadmap', duration: 8, isPreview: true, content: 'Overview of what you will build and learn in this course.' },
          { title: 'Setting Up Node.js and MongoDB', duration: 15, content: 'Installing Node.js, MongoDB Community Server, and configuring your environment.' },
          { title: 'Project Architecture Overview', duration: 12, content: 'Understanding the client/server monorepo structure used throughout the course.' },
          { title: 'Building Your First Express Server', duration: 20, content: 'Creating routes, middleware, and a basic REST endpoint.' },
        ],
      },
      {
        title: 'Backend: APIs, Auth & Database',
        description: 'Designing a secure, scalable REST API.',
        lessons: [
          { title: 'Modeling Data with Mongoose', duration: 18, content: 'Schemas, validation, indexes, and relationships.' },
          { title: 'JWT Authentication From Scratch', duration: 25, content: 'Implementing register/login with bcrypt and JWT.' },
          { title: 'Role-Based Authorization Middleware', duration: 16, content: 'Protecting routes for admin vs. student roles.' },
          { title: 'Error Handling & Validation', duration: 14, content: 'Centralized error handling with Zod validation.' },
          { title: 'Integrating Razorpay Payments', duration: 22, content: 'Creating orders and verifying payment signatures server-side.' },
        ],
      },
      {
        title: 'Frontend: React & Deployment',
        description: 'Building the UI and shipping to production.',
        lessons: [
          { title: 'React Project Structure with Vite', duration: 15, content: 'Organizing components, pages, and services.' },
          { title: 'Global State with Context API', duration: 18, content: 'Managing auth state across the app.' },
          { title: 'Consuming REST APIs with Axios', duration: 14, content: 'Setting up interceptors and error handling.' },
          { title: 'Deploying to Production', duration: 20, content: 'Deploying the client and server with environment configuration.' },
        ],
      },
    ],
  },
  {
    title: 'React.js Masterclass',
    shortDescription: 'Master modern React: hooks, performance, state management, and real-world patterns.',
    description:
      'Go from React fundamentals to advanced patterns used in production applications. This course covers hooks, ' +
      'context, performance optimization, routing, and testing so you can build fast, maintainable UIs with confidence.',
    thumbnail: youtubeThumbnail('React.js Masterclass'),
    category: 'Web Development',
    level: 'BEGINNER',
    language: 'English',
    price: 2999,
    originalPrice: 5999,
    instructor: {
      name: 'Rohan Mehta',
      bio: 'Frontend architect and React community speaker.',
      avatar: thumbnail('instructor-rohan'),
    },
    learningObjectives: [
      'Understand React hooks in depth (useState, useEffect, useMemo, useCallback)',
      'Build reusable, accessible component libraries',
      'Manage routing with React Router',
      'Optimize rendering performance',
      'Write maintainable component architecture',
    ],
    requirements: ['Basic JavaScript (ES6+)', 'HTML & CSS fundamentals'],
    modules: [
      {
        title: 'React Fundamentals',
        description: 'Core concepts every React developer needs.',
        lessons: [
          { title: 'Why React? Course Overview', duration: 7, isPreview: true, content: 'What React solves and what you will build.' },
          { title: 'JSX and Components', duration: 14, content: 'Writing your first components with JSX.' },
          { title: 'Props and Component Composition', duration: 16, content: 'Passing data and composing UI trees.' },
          { title: 'State with useState', duration: 18, content: 'Managing local component state.' },
        ],
      },
      {
        title: 'Hooks & State Management',
        description: 'Going deeper with hooks and app-wide state.',
        lessons: [
          { title: 'useEffect and Side Effects', duration: 20, content: 'Data fetching, subscriptions, and cleanup.' },
          { title: 'Context API for Global State', duration: 17, content: 'Avoiding prop drilling with Context.' },
          { title: 'Custom Hooks', duration: 15, content: 'Extracting reusable logic into custom hooks.' },
          { title: 'Performance: useMemo & useCallback', duration: 19, content: 'Avoiding unnecessary re-renders.' },
          { title: 'React Router Essentials', duration: 21, content: 'Client-side routing and protected routes.' },
        ],
      },
    ],
  },
  {
    title: 'JavaScript from Beginner to Advanced',
    shortDescription: 'A complete JavaScript course covering fundamentals through advanced asynchronous patterns.',
    description:
      'Learn JavaScript the right way — from variables and functions to closures, prototypes, async/await, and modern ' +
      'ES2020+ features. Perfect as a foundation before diving into any frontend or backend framework.',
    thumbnail: youtubeThumbnail('JavaScript from Beginner to Advanced'),
    category: 'Web Development',
    level: 'BEGINNER',
    language: 'English',
    price: 2499,
    originalPrice: 4499,
    instructor: {
      name: 'Priya Nair',
      bio: 'JavaScript instructor with 100k+ students taught online.',
      avatar: thumbnail('instructor-priya'),
    },
    learningObjectives: [
      'Master JavaScript syntax and core concepts',
      'Understand closures, scope, and the event loop',
      'Work confidently with async/await and Promises',
      'Use modern ES2020+ features',
      'Debug JavaScript effectively',
    ],
    requirements: ['No prior programming experience required'],
    modules: [
      {
        title: 'JavaScript Basics',
        description: 'Variables, types, and control flow.',
        lessons: [
          { title: 'Welcome to the Course', duration: 6, isPreview: true, content: 'How the course is structured.' },
          { title: 'Variables, Data Types & Operators', duration: 16, content: 'let, const, var, and JavaScript data types.' },
          { title: 'Functions and Scope', duration: 18, content: 'Function declarations, expressions, and scope rules.' },
          { title: 'Arrays and Objects', duration: 20, content: 'Working with core JavaScript data structures.' },
          { title: 'Control Flow & Loops', duration: 15, content: 'Conditionals, for/while loops, and iteration.' },
        ],
      },
      {
        title: 'Intermediate Concepts',
        description: 'Closures, the DOM, and prototypes.',
        lessons: [
          { title: 'Closures Explained', duration: 19, content: 'Understanding lexical scope and closures.' },
          { title: 'The DOM and Events', duration: 22, content: 'Manipulating the DOM and handling events.' },
          { title: 'Prototypes and Classes', duration: 17, content: 'Object-oriented patterns in JavaScript.' },
        ],
      },
      {
        title: 'Asynchronous JavaScript',
        description: 'Promises, async/await, and the event loop.',
        lessons: [
          { title: 'Understanding the Event Loop', duration: 18, content: 'How JavaScript handles concurrency.' },
          { title: 'Promises in Depth', duration: 20, content: 'Creating and chaining promises.' },
          { title: 'Async/Await Patterns', duration: 21, content: 'Writing clean asynchronous code.' },
          { title: 'Fetching Data from APIs', duration: 16, content: 'Using fetch and handling errors gracefully.' },
        ],
      },
    ],
  },
];

async function seed() {
  await connectDB();

  console.log('[seed] Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Module.deleteMany({}),
    Lesson.deleteMany({}),
    Enrollment.deleteMany({}),
    Payment.deleteMany({}),
  ]);

  console.log('[seed] Creating admin user...');
  const admin = await User.create({
    name: 'Platform Admin',
    email: 'admin@example.com',
    password: 'Admin@123',
    role: ROLES.ADMIN,
  });

  console.log('[seed] Creating demo student user...');
  const student = await User.create({
    name: 'Demo Student',
    email: 'student@example.com',
    password: 'Student@123',
    role: ROLES.STUDENT,
  });

  console.log('[seed] Creating courses, modules, and lessons...');
  for (const courseData of coursesData) {
    const { modules, ...courseFields } = courseData;
    const slug = courseFields.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-');

    const course = await Course.create({
      ...courseFields,
      slug,
      isPublished: true,
      createdBy: admin._id,
      rating: 4.6 + Math.random() * 0.3,
      ratingCount: Math.floor(50 + Math.random() * 400),
      studentsCount: Math.floor(100 + Math.random() * 2000),
    });

    let totalDuration = 0;
    let order = 0;
    for (const moduleData of modules) {
      const { lessons, ...moduleFields } = moduleData;
      const mod = await Module.create({ ...moduleFields, course: course._id, order: order++ });

      let lessonOrder = 0;
      for (const lessonData of lessons) {
        await Lesson.create({
          ...lessonData,
          videoUrl: youtubeVideoUrl(courseFields.title),
          resources: [{ title: 'Lesson slides (PDF)', url: 'https://example.com/resources/slides.pdf' }],
          module: mod._id,
          course: course._id,
          order: lessonOrder++,
          isPreview: Boolean(lessonData.isPreview),
        });
        totalDuration += lessonData.duration;
      }
    }

    course.duration = totalDuration;
    await course.save();
    console.log(`  - Created course "${course.title}" (${modules.length} modules)`);
  }

  console.log('\n[seed] Done!\n');
  console.log('Admin login:    admin@example.com / Admin@123');
  console.log('Student login:  student@example.com / Student@123');
  console.log('\nNOTE: These are development/demo credentials only. Change them before any production deployment.\n');

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
