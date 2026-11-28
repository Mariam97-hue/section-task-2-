import { addDays, toISODate } from '../utils/helpers';

// Dates are generated relative to "today" so the demo always has
// realistic recent requests and upcoming classes.
const daysFromToday = (n) => toISODate(addDays(new Date(), n));

export const DEFAULT_STUDENT_PASSWORD = 'student123';

export function createInitialData() {
  // ---------- Users (1 admin + 5 students) ----------
  const users = [
    {
      id: 'u-admin',
      role: 'admin',
      name: 'Sarah Mitchell',
      email: 'admin@example.com',
      password: 'admin123',
      phone: '(555) 010-0001',
      createdAt: daysFromToday(-180),
    },
    {
      id: 'stu-1',
      role: 'student',
      name: 'Emily Johnson',
      email: 'student@example.com',
      password: DEFAULT_STUDENT_PASSWORD,
      phone: '(555) 201-3344',
      createdAt: daysFromToday(-60),
    },
    {
      id: 'stu-2',
      role: 'student',
      name: 'Michael Chen',
      email: 'michael.chen@example.com',
      password: DEFAULT_STUDENT_PASSWORD,
      phone: '(555) 342-8890',
      createdAt: daysFromToday(-55),
    },
    {
      id: 'stu-3',
      role: 'student',
      name: 'Sofia Rodriguez',
      email: 'sofia.rodriguez@example.com',
      password: DEFAULT_STUDENT_PASSWORD,
      phone: '(555) 478-1203',
      createdAt: daysFromToday(-41),
    },
    {
      id: 'stu-4',
      role: 'student',
      name: 'James Wilson',
      email: 'james.wilson@example.com',
      password: DEFAULT_STUDENT_PASSWORD,
      phone: '(555) 619-7754',
      createdAt: daysFromToday(-30),
    },
    {
      id: 'stu-5',
      role: 'student',
      name: 'Aisha Patel',
      email: 'aisha.patel@example.com',
      password: DEFAULT_STUDENT_PASSWORD,
      phone: '(555) 735-4410',
      createdAt: daysFromToday(-12),
    },
  ];

  // ---------- Courses (8) ----------
  // `seats` is the total capacity. Available seats = seats - approved enrollments.
  const courses = [
    {
      id: 'crs-1',
      name: 'Introduction to Web Development',
      description:
        'Learn the building blocks of the web — HTML, CSS and modern JavaScript — and build your own responsive website from scratch.',
      instructor: 'Dr. Alan Brooks',
      duration: '8 weeks',
      seats: 30,
      status: 'active',
    },
    {
      id: 'crs-2',
      name: 'Data Structures & Algorithms',
      description:
        'Master arrays, linked lists, trees, graphs and the classic algorithms used to solve real-world programming problems efficiently.',
      instructor: 'Prof. Linda Park',
      duration: '12 weeks',
      seats: 25,
      status: 'active',
    },
    {
      id: 'crs-3',
      name: 'UI/UX Design Fundamentals',
      description:
        'Discover user research, wireframing, prototyping and visual design principles to create intuitive digital products.',
      instructor: 'Maya Thompson',
      duration: '6 weeks',
      seats: 20,
      status: 'active',
    },
    {
      id: 'crs-4',
      name: 'Python for Data Science',
      description:
        'Analyze and visualize data with Python, Pandas and Matplotlib, and get an introduction to machine learning concepts.',
      instructor: 'Dr. Raj Kumar',
      duration: '10 weeks',
      seats: 30,
      status: 'active',
    },
    {
      id: 'crs-5',
      name: 'Digital Marketing Essentials',
      description:
        'Explore SEO, social media, email campaigns and analytics to plan and measure effective online marketing strategies.',
      instructor: 'Jessica Lee',
      duration: '4 weeks',
      seats: 40,
      status: 'active',
    },
    {
      id: 'crs-6',
      name: 'Cloud Computing Basics',
      description:
        'Understand cloud service models, virtualization, storage and deployment, with hands-on labs on popular cloud platforms.',
      instructor: 'Mark Davis',
      duration: '8 weeks',
      seats: 25,
      status: 'active',
    },
    {
      id: 'crs-7',
      name: 'Mobile App Development',
      description:
        'Build cross-platform mobile apps with React Native, covering navigation, state management and publishing to app stores.',
      instructor: 'Carlos Rivera',
      duration: '10 weeks',
      seats: 20,
      status: 'inactive',
    },
    {
      id: 'crs-8',
      name: 'Business Communication Skills',
      description:
        'Improve your writing, presentation and negotiation skills to communicate confidently and professionally in the workplace.',
      instructor: 'Dr. Helen Carter',
      duration: '5 weeks',
      seats: 15,
      status: 'active',
    },
  ];

  // ---------- Enrollments (10: 5 approved, 3 pending, 2 rejected) ----------
  const enrollments = [
    {
      id: 'enr-1',
      studentId: 'stu-1',
      courseId: 'crs-1',
      requestDate: daysFromToday(-28),
      status: 'approved',
      reviewedDate: daysFromToday(-26),
      schedule: { startDate: daysFromToday(-21), days: ['Mon', 'Wed'], startTime: '09:00', endTime: '10:30' },
    },
    {
      id: 'enr-2',
      studentId: 'stu-1',
      courseId: 'crs-4',
      requestDate: daysFromToday(-15),
      status: 'approved',
      reviewedDate: daysFromToday(-13),
      schedule: { startDate: daysFromToday(-7), days: ['Tue', 'Thu'], startTime: '14:00', endTime: '15:30' },
    },
    {
      id: 'enr-3',
      studentId: 'stu-1',
      courseId: 'crs-3',
      requestDate: daysFromToday(-2),
      status: 'pending',
      reviewedDate: null,
      schedule: null,
    },
    {
      id: 'enr-4',
      studentId: 'stu-1',
      courseId: 'crs-5',
      requestDate: daysFromToday(-20),
      status: 'rejected',
      reviewedDate: daysFromToday(-18),
      schedule: null,
    },
    {
      id: 'enr-5',
      studentId: 'stu-2',
      courseId: 'crs-2',
      requestDate: daysFromToday(-25),
      status: 'approved',
      reviewedDate: daysFromToday(-24),
      schedule: { startDate: daysFromToday(-14), days: ['Mon', 'Wed', 'Fri'], startTime: '11:00', endTime: '12:00' },
    },
    {
      id: 'enr-6',
      studentId: 'stu-2',
      courseId: 'crs-6',
      requestDate: daysFromToday(-1),
      status: 'pending',
      reviewedDate: null,
      schedule: null,
    },
    {
      id: 'enr-7',
      studentId: 'stu-3',
      courseId: 'crs-3',
      requestDate: daysFromToday(-18),
      status: 'approved',
      reviewedDate: daysFromToday(-17),
      schedule: { startDate: daysFromToday(-10), days: ['Tue'], startTime: '10:00', endTime: '12:00' },
    },
    {
      id: 'enr-8',
      studentId: 'stu-3',
      courseId: 'crs-8',
      requestDate: daysFromToday(-9),
      status: 'rejected',
      reviewedDate: daysFromToday(-8),
      schedule: null,
    },
    {
      id: 'enr-9',
      studentId: 'stu-4',
      courseId: 'crs-6',
      requestDate: daysFromToday(-6),
      status: 'approved',
      reviewedDate: daysFromToday(-5),
      schedule: { startDate: daysFromToday(4), days: ['Fri'], startTime: '13:00', endTime: '15:00' },
    },
    {
      id: 'enr-10',
      studentId: 'stu-5',
      courseId: 'crs-1',
      requestDate: daysFromToday(0),
      status: 'pending',
      reviewedDate: null,
      schedule: null,
    },
  ];

  return { users, courses, enrollments };
}
