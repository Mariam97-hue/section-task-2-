import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Users,
} from 'lucide-react';

// Sidebar links for each role. `end: true` makes the link active only on an exact match.
export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/enrollments', label: 'Enrollments', icon: ClipboardList },
];

export const STUDENT_NAV = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'Browse Courses', icon: GraduationCap },
  { to: '/student/enrollments', label: 'My Enrollments', icon: ClipboardList },
  { to: '/student/schedule', label: 'My Schedule', icon: CalendarDays },
];
