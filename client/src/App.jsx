import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';
import { StudentRoute } from './routes/StudentRoute.jsx';
import { AdminRoute } from './routes/AdminRoute.jsx';

import { Home } from './pages/Home.jsx';
import { Courses } from './pages/Courses.jsx';
import { CourseDetails } from './pages/CourseDetails.jsx';
import { Login } from './pages/Login.jsx';
import { Register } from './pages/Register.jsx';
import { AdminLogin } from './pages/AdminLogin.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Learn } from './pages/Learn.jsx';
import { NotFound } from './pages/NotFound.jsx';

import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';
import { AdminCourses } from './pages/admin/AdminCourses.jsx';
import { AdminCourseForm } from './pages/admin/AdminCourseForm.jsx';
import { AdminStudents } from './pages/admin/AdminStudents.jsx';
import { AdminPayments } from './pages/admin/AdminPayments.jsx';
import { AdminSettings } from './pages/admin/AdminSettings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<CourseDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<StudentRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<StudentRoute />}>
          <Route path="/learn/:courseId" element={<Learn />} />
        </Route>
      </Route>

      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/courses/create" element={<AdminCourseForm />} />
          <Route path="/admin/courses/:id/edit" element={<AdminCourseForm />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
