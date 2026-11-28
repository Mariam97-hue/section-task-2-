import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Hourglass, RotateCcw, Users } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useData } from '../../hooks/useData';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDate, getInitials } from '../../utils/helpers';

export default function AdminDashboard() {
  const { students, courses, enrollments, getStudentById, getCourseById, getApprovedCount, resetData } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  const pendingCount = enrollments.filter((e) => e.status === 'pending').length;
  const approvedCount = enrollments.filter((e) => e.status === 'approved').length;
  const activeCourses = courses.filter((c) => c.status === 'active').length;

  const recentRequests = useMemo(
    () => [...enrollments].sort((a, b) => b.requestDate.localeCompare(a.requestDate)).slice(0, 6),
    [enrollments],
  );

  const courseCapacity = useMemo(
    () =>
      courses
        .filter((c) => c.status === 'active')
        .map((c) => ({ ...c, taken: getApprovedCount(c.id) }))
        .sort((a, b) => b.taken / b.seats - a.taken / a.seats)
        .slice(0, 6),
    [courses, getApprovedCount],
  );

  const handleReset = () => {
    resetData();
    setConfirmReset(false);
    showToast('Demo data has been restored.', 'info');
  };

  return (
    <div className="page">
      <PageHeader
        title={`Welcome back, ${currentUser.name.split(' ')[0]} 👋`}
        description="Here’s what’s happening with your students and courses today."
        actions={
          <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={16} /> Reset Demo Data
          </button>
        }
      />

      <div className="stats-grid">
        <StatCard icon={Users} label="Total Students" value={students.length} color="blue" to="/admin/students" hint="Registered accounts" />
        <StatCard
          icon={BookOpen}
          label="Total Courses"
          value={courses.length}
          color="purple"
          to="/admin/courses"
          hint={`${activeCourses} active`}
        />
        <StatCard
          icon={Hourglass}
          label="Pending Requests"
          value={pendingCount}
          color="orange"
          to="/admin/enrollments"
          hint="Awaiting review"
        />
        <StatCard
          icon={CheckCircle2}
          label="Approved Enrollments"
          value={approvedCount}
          color="green"
          to="/admin/enrollments"
          hint="Active enrollments"
        />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Enrollment Requests</h3>
              <p className="card-subtitle">Latest activity from students</p>
            </div>
            <Link to="/admin/enrollments" className="link-btn">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <EmptyState title="No enrollment requests" message="Requests from students will show up here." />
          ) : (
            <ul className="activity-list">
              {recentRequests.map((enrollment) => {
                const student = getStudentById(enrollment.studentId);
                const course = getCourseById(enrollment.courseId);
                return (
                  <li key={enrollment.id} className="activity-item">
                    <div className="avatar avatar-sm">{getInitials(student?.name)}</div>
                    <div className="activity-text">
                      <p>
                        <strong>{student?.name ?? 'Unknown'}</strong> requested <strong>{course?.name ?? 'Unknown'}</strong>
                      </p>
                      <span className="muted">{formatDate(enrollment.requestDate)}</span>
                    </div>
                    <StatusBadge status={enrollment.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Course Capacity</h3>
              <p className="card-subtitle">Seats filled in active courses</p>
            </div>
            <Link to="/admin/courses" className="link-btn">
              Manage <ArrowRight size={16} />
            </Link>
          </div>
          {courseCapacity.length === 0 ? (
            <EmptyState title="No active courses" message="Add or activate a course to see capacity." />
          ) : (
            <ul className="capacity-list">
              {courseCapacity.map((course) => {
                const percent = Math.min(100, Math.round((course.taken / course.seats) * 100));
                return (
                  <li key={course.id}>
                    <div className="capacity-row">
                      <span className="capacity-name">{course.name}</span>
                      <span className="muted">
                        {course.taken}/{course.seats}
                      </span>
                    </div>
                    <div className="progress" aria-label={`${percent}% full`}>
                      <div
                        className={`progress-bar ${percent >= 90 ? 'is-danger' : percent >= 60 ? 'is-warning' : ''}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        isOpen={confirmReset}
        title="Reset demo data?"
        message="All students, courses and enrollments will be restored to the original demo data. Any changes you made will be lost."
        confirmLabel="Reset Data"
        variant="warning"
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
