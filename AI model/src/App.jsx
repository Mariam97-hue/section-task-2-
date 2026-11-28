import { Route, Routes } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import { ProtectedRoute, PublicRoute, RootRedirect } from './components/RouteGuards';
import { ADMIN_NAV, STUDENT_NAV } from './data/navigation';

import Login from './pages/Login';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import Students from './pages/admin/Students';
import Courses from './pages/admin/Courses';
import Enrollments from './pages/admin/Enrollments';
import StudentDashboard from './pages/student/StudentDashboard';
import BrowseCourses from './pages/student/BrowseCourses';
import MyEnrollments from './pages/student/MyEnrollments';
import MySchedule from './pages/student/MySchedule';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Admin area */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <DashboardLayout navItems={ADMIN_NAV} roleLabel="Admin Portal" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="courses" element={<Courses />} />
        <Route path="enrollments" element={<Enrollments />} />
      </Route>

      {/* Student area */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <DashboardLayout navItems={STUDENT_NAV} roleLabel="Student Portal" />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<BrowseCourses />} />
        <Route path="enrollments" element={<MyEnrollments />} />
        <Route path="schedule" element={<MySchedule />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
