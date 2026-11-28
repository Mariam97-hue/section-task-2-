import { createContext, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { createInitialData, DEFAULT_STUDENT_PASSWORD } from '../data/mockData';
import { generateId, todayISO } from '../utils/helpers';

export const DataContext = createContext(null);

/**
 * Holds all application data (users, courses, enrollments) and every action
 * that changes it. Everything is persisted to LocalStorage automatically.
 */
export function DataProvider({ children }) {
  const [users, setUsers] = useLocalStorage('users', () => createInitialData().users);
  const [courses, setCourses] = useLocalStorage('courses', () => createInitialData().courses);
  const [enrollments, setEnrollments] = useLocalStorage(
    'enrollments',
    () => createInitialData().enrollments,
  );

  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  // ---------- Lookups ----------

  const getStudentById = useCallback((id) => users.find((u) => u.id === id), [users]);
  const getCourseById = useCallback((id) => courses.find((c) => c.id === id), [courses]);

  const getApprovedCount = useCallback(
    (courseId) => enrollments.filter((e) => e.courseId === courseId && e.status === 'approved').length,
    [enrollments],
  );

  const getAvailableSeats = useCallback(
    (courseId) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return 0;
      return Math.max(0, Number(course.seats) - getApprovedCount(courseId));
    },
    [courses, getApprovedCount],
  );

  const isEmailTaken = useCallback(
    (email, excludeUserId = null) =>
      users.some(
        (u) => u.id !== excludeUserId && u.email.toLowerCase() === email.trim().toLowerCase(),
      ),
    [users],
  );

  // ---------- Students ----------

  const addStudent = (values) => {
    const student = {
      id: generateId('stu'),
      role: 'student',
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      password: DEFAULT_STUDENT_PASSWORD,
      createdAt: todayISO(),
    };
    setUsers((prev) => [...prev, student]);
    return student;
  };

  const updateStudent = (id, values) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              name: values.name.trim(),
              email: values.email.trim().toLowerCase(),
              phone: values.phone.trim(),
            }
          : u,
      ),
    );
  };

  /** Deleting a student also removes all of their enrollments. */
  const deleteStudent = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setEnrollments((prev) => prev.filter((e) => e.studentId !== id));
  };

  // ---------- Courses ----------

  const normalizeCourse = (values) => ({
    name: values.name.trim(),
    description: values.description.trim(),
    instructor: values.instructor.trim(),
    duration: values.duration.trim(),
    seats: Number(values.seats),
    status: values.status,
  });

  const addCourse = (values) => {
    const course = { id: generateId('crs'), ...normalizeCourse(values) };
    setCourses((prev) => [...prev, course]);
    return course;
  };

  const updateCourse = (id, values) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...normalizeCourse(values) } : c)));
  };

  /** Deleting a course also removes all enrollments for it. */
  const deleteCourse = (id) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setEnrollments((prev) => prev.filter((e) => e.courseId !== id));
  };

  // ---------- Enrollments ----------

  /** Student requests to join a course. Returns { ok, message }. */
  const requestEnrollment = (studentId, courseId) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return { ok: false, message: 'Course not found.' };
    if (course.status !== 'active') return { ok: false, message: 'This course is not accepting enrollments.' };

    const existing = enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
    if (existing?.status === 'pending')
      return { ok: false, message: 'You already have a pending request for this course.' };
    if (existing?.status === 'approved')
      return { ok: false, message: 'You are already enrolled in this course.' };
    if (getAvailableSeats(courseId) <= 0) return { ok: false, message: 'Sorry, this course is full.' };

    if (existing) {
      // A previously rejected request is re-submitted instead of creating a duplicate.
      setEnrollments((prev) =>
        prev.map((e) =>
          e.id === existing.id
            ? { ...e, status: 'pending', requestDate: todayISO(), reviewedDate: null, schedule: null }
            : e,
        ),
      );
      return { ok: true, message: `Your request for "${course.name}" was re-submitted.` };
    }

    setEnrollments((prev) => {
      // Guard against double clicks creating duplicates.
      if (prev.some((e) => e.studentId === studentId && e.courseId === courseId)) return prev;
      return [
        ...prev,
        {
          id: generateId('enr'),
          studentId,
          courseId,
          requestDate: todayISO(),
          status: 'pending',
          reviewedDate: null,
          schedule: null,
        },
      ];
    });
    return { ok: true, message: `Enrollment request for "${course.name}" sent! Status: Pending.` };
  };

  /** Approve a request (or update the schedule of an approved one). Returns { ok, message }. */
  const approveEnrollment = (enrollmentId, schedule) => {
    const enrollment = enrollments.find((e) => e.id === enrollmentId);
    if (!enrollment) return { ok: false, message: 'Enrollment not found.' };

    const wasApproved = enrollment.status === 'approved';
    if (!wasApproved && getAvailableSeats(enrollment.courseId) <= 0)
      return { ok: false, message: 'No seats left in this course. Increase seats before approving.' };

    setEnrollments((prev) =>
      prev.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              status: 'approved',
              reviewedDate: wasApproved ? e.reviewedDate : todayISO(),
              schedule: { ...schedule, days: [...schedule.days] },
            }
          : e,
      ),
    );
    return {
      ok: true,
      message: wasApproved ? 'Schedule updated successfully.' : 'Enrollment approved and schedule assigned.',
    };
  };

  const rejectEnrollment = (enrollmentId) => {
    setEnrollments((prev) =>
      prev.map((e) =>
        e.id === enrollmentId ? { ...e, status: 'rejected', reviewedDate: todayISO(), schedule: null } : e,
      ),
    );
  };

  /** Students can withdraw a request while it is still pending. */
  const cancelEnrollment = (enrollmentId) => {
    setEnrollments((prev) => prev.filter((e) => !(e.id === enrollmentId && e.status === 'pending')));
  };

  // ---------- Demo helpers ----------

  const resetData = () => {
    const fresh = createInitialData();
    setUsers(fresh.users);
    setCourses(fresh.courses);
    setEnrollments(fresh.enrollments);
  };

  const value = {
    users,
    students,
    courses,
    enrollments,
    getStudentById,
    getCourseById,
    getApprovedCount,
    getAvailableSeats,
    isEmailTaken,
    addStudent,
    updateStudent,
    deleteStudent,
    addCourse,
    updateCourse,
    deleteCourse,
    requestEnrollment,
    approveEnrollment,
    rejectEnrollment,
    cancelEnrollment,
    resetData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
