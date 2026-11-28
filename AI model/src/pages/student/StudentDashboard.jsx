import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock, GraduationCap, Hourglass, User } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { formatDate, formatTime, getCourseColor, getRelativeDayLabel, getUpcomingSessions } from '../../utils/helpers';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const { courses, enrollments, getCourseById } = useData();

  const myEnrollments = useMemo(
    () => enrollments.filter((e) => e.studentId === currentUser.id),
    [enrollments, currentUser.id],
  );

  const availableCourses = courses.filter((c) => c.status === 'active').length;
  const pendingCount = myEnrollments.filter((e) => e.status === 'pending').length;
  const approvedCount = myEnrollments.filter((e) => e.status === 'approved').length;

  const upcomingSessions = useMemo(() => getUpcomingSessions(myEnrollments, courses, 7), [myEnrollments, courses]);

  const recentRequests = useMemo(
    () => [...myEnrollments].sort((a, b) => b.requestDate.localeCompare(a.requestDate)).slice(0, 5),
    [myEnrollments],
  );

  return (
    <div className="page">
      <PageHeader
        title={`Hello, ${currentUser.name.split(' ')[0]} 👋`}
        description="Track your courses, requests and upcoming classes."
        actions={
          <Link to="/student/courses" className="btn btn-primary">
            <GraduationCap size={18} /> Browse Courses
          </Link>
        }
      />

      <div className="stats-grid">
        <StatCard icon={BookOpen} label="Available Courses" value={availableCourses} color="blue" to="/student/courses" hint="Open for enrollment" />
        <StatCard icon={Hourglass} label="My Pending Requests" value={pendingCount} color="orange" to="/student/enrollments" hint="Awaiting approval" />
        <StatCard icon={CheckCircle2} label="Approved Courses" value={approvedCount} color="green" to="/student/enrollments" hint="You’re enrolled" />
        <StatCard icon={CalendarDays} label="Upcoming Classes" value={upcomingSessions.length} color="purple" to="/student/schedule" hint="Next 7 days" />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upcoming Classes</h3>
              <p className="card-subtitle">Your sessions for the next 7 days</p>
            </div>
            <Link to="/student/schedule" className="link-btn">
              Full schedule <ArrowRight size={16} />
            </Link>
          </div>
          {upcomingSessions.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No upcoming classes"
              message="Once an admin approves your enrollment, your classes will appear here."
            />
          ) : (
            <ul className="session-list">
              {upcomingSessions.slice(0, 6).map((session) => (
                <li key={session.id} className="session-item">
                  <div className={`session-color color-${getCourseColor(session.course.id)}`} />
                  <div className="session-info">
                    <p className="cell-title">{session.course.name}</p>
                    <p className="cell-subtitle">
                      <User size={13} /> {session.course.instructor}
                    </p>
                  </div>
                  <div className="session-when">
                    <p className="cell-title">{getRelativeDayLabel(session.date)}</p>
                    <p className="cell-subtitle">
                      <Clock size={13} /> {formatTime(session.startTime)} – {formatTime(session.endTime)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">My Recent Requests</h3>
              <p className="card-subtitle">Status of your enrollment requests</p>
            </div>
            <Link to="/student/enrollments" className="link-btn">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <EmptyState
              title="No requests yet"
              message="Browse the course catalog and request to join a course."
              action={
                <Link to="/student/courses" className="btn btn-primary">
                  Browse Courses
                </Link>
              }
            />
          ) : (
            <ul className="activity-list">
              {recentRequests.map((enrollment) => {
                const course = getCourseById(enrollment.courseId);
                return (
                  <li key={enrollment.id} className="activity-item">
                    <div className={`course-dot color-${getCourseColor(enrollment.courseId)}`}>
                      <BookOpen size={16} />
                    </div>
                    <div className="activity-text">
                      <p>
                        <strong>{course?.name ?? 'Unknown course'}</strong>
                      </p>
                      <span className="muted">Requested {formatDate(enrollment.requestDate)}</span>
                    </div>
                    <StatusBadge status={enrollment.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
