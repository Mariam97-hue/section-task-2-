// ---------- Constants ----------

/** Days of the week in display order (Monday first). */
export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DAY_FULL_NAMES = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};

// JavaScript's Date#getDay() returns 0 for Sunday.
const JS_DAY_TO_NAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const COURSE_COLORS = ['blue', 'green', 'orange', 'purple', 'teal', 'pink', 'indigo', 'amber'];

// ---------- IDs ----------

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Dates ----------
// Dates are stored as "YYYY-MM-DD" strings in local time. This keeps them
// readable in LocalStorage and lets us compare them as plain strings.

export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function formatDate(iso) {
  const date = parseISODate(iso);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** "14:30" -> "2:30 PM" */
export function formatTime(time) {
  if (!time) return '—';
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

export function getDayName(date) {
  return JS_DAY_TO_NAME[date.getDay()];
}

export function sortDays(days) {
  return [...days].sort((a, b) => WEEK_DAYS.indexOf(a) - WEEK_DAYS.indexOf(b));
}

/** Human friendly label: "Today", "Tomorrow" or "Friday, Nov 6". */
export function getRelativeDayLabel(iso) {
  if (iso === todayISO()) return 'Today';
  if (iso === toISODate(addDays(new Date(), 1))) return 'Tomorrow';
  return parseISODate(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

// ---------- Schedules ----------

export function formatScheduleDays(schedule) {
  if (!schedule) return 'Not assigned';
  return sortDays(schedule.days).join(', ');
}

export function formatScheduleTime(schedule) {
  if (!schedule) return '';
  return `${formatTime(schedule.startTime)} – ${formatTime(schedule.endTime)}`;
}

/**
 * Build a list of concrete class sessions for the next `daysAhead` days
 * from the approved enrollments of a student.
 */
export function getUpcomingSessions(enrollments, courses, daysAhead = 7) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const sessions = [];

  for (let offset = 0; offset < daysAhead; offset += 1) {
    const date = addDays(today, offset);
    const iso = toISODate(date);
    const dayName = getDayName(date);

    enrollments.forEach((enrollment) => {
      const { schedule } = enrollment;
      if (enrollment.status !== 'approved' || !schedule) return;
      if (schedule.startDate > iso) return; // course has not started yet
      if (!schedule.days.includes(dayName)) return;
      if (offset === 0 && schedule.endTime <= nowTime) return; // already finished today

      const course = courses.find((c) => c.id === enrollment.courseId);
      if (!course) return;

      sessions.push({
        id: `${enrollment.id}-${iso}`,
        date: iso,
        dayName,
        course,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
      });
    });
  }

  return sessions.sort((a, b) =>
    a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date),
  );
}

// ---------- Students ----------

/** enrolled = at least one approved course, pending = waiting only, otherwise not-enrolled. */
export function getStudentEnrollmentStatus(studentId, enrollments) {
  const mine = enrollments.filter((e) => e.studentId === studentId);
  if (mine.some((e) => e.status === 'approved')) return 'enrolled';
  if (mine.some((e) => e.status === 'pending')) return 'pending';
  return 'not-enrolled';
}

// ---------- Routing ----------

/** Home route for a given role. */
export function getHomePath(role) {
  return role === 'admin' ? '/admin' : '/student';
}

// ---------- Misc UI helpers ----------

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Gives each course a stable color based on its id. */
export function getCourseColor(courseId = '') {
  let hash = 0;
  for (let i = 0; i < courseId.length; i += 1) {
    hash = (hash * 31 + courseId.charCodeAt(i)) >>> 0;
  }
  return COURSE_COLORS[hash % COURSE_COLORS.length];
}
