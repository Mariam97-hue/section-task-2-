import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Trash2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import FilterTabs from '../../components/FilterTabs';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatScheduleDays, formatScheduleTime } from '../../utils/helpers';

export default function MyEnrollments() {
  const { currentUser } = useAuth();
  const { enrollments, getCourseById, cancelEnrollment } = useData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);

  const myEnrollments = useMemo(
    () =>
      enrollments
        .filter((e) => e.studentId === currentUser.id)
        .map((e) => ({ ...e, course: getCourseById(e.courseId) }))
        .sort((a, b) => b.requestDate.localeCompare(a.requestDate)),
    [enrollments, currentUser.id, getCourseById],
  );

  const countBy = (status) => myEnrollments.filter((e) => e.status === status).length;
  const tabs = [
    { value: 'all', label: 'All', count: myEnrollments.length },
    { value: 'pending', label: 'Pending', count: countBy('pending') },
    { value: 'approved', label: 'Approved', count: countBy('approved') },
    { value: 'rejected', label: 'Rejected', count: countBy('rejected') },
  ];

  const visible = myEnrollments.filter((e) => statusFilter === 'all' || e.status === statusFilter);

  const handleCancel = () => {
    cancelEnrollment(cancelTarget.id);
    showToast(`Your request for "${cancelTarget.course?.name}" was cancelled.`, 'info');
    setCancelTarget(null);
  };

  return (
    <div className="page">
      <PageHeader
        title="My Enrollments"
        description="All the courses you have requested to join."
        actions={
          <Link to="/student/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        }
      />

      <section className="card">
        <div className="toolbar">
          <FilterTabs options={tabs} value={statusFilter} onChange={setStatusFilter} label="Filter by status" />
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={myEnrollments.length === 0 ? 'You haven’t requested any courses yet' : 'Nothing here'}
            message={
              myEnrollments.length === 0
                ? 'Browse the catalog and request to enroll in a course.'
                : 'No enrollments match this status.'
            }
            action={
              myEnrollments.length === 0 && (
                <Link to="/student/courses" className="btn btn-primary">
                  Browse Courses
                </Link>
              )
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th>Assigned Schedule</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((enrollment) => (
                  <tr key={enrollment.id}>
                    <td>
                      <p className="cell-title">{enrollment.course?.name ?? 'Unknown course'}</p>
                      <p className="cell-subtitle">
                        {enrollment.course?.instructor} · {enrollment.course?.duration}
                      </p>
                    </td>
                    <td>{formatDate(enrollment.requestDate)}</td>
                    <td>
                      <StatusBadge status={enrollment.status} />
                    </td>
                    <td>
                      {enrollment.status === 'approved' && enrollment.schedule ? (
                        <>
                          <p className="cell-title">{formatScheduleDays(enrollment.schedule)}</p>
                          <p className="cell-subtitle">
                            {formatScheduleTime(enrollment.schedule)} · starts {formatDate(enrollment.schedule.startDate)}
                          </p>
                        </>
                      ) : enrollment.status === 'pending' ? (
                        <span className="muted">Awaiting admin approval</span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <div className="row-actions">
                        {enrollment.status === 'pending' ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger-soft"
                            onClick={() => setCancelTarget(enrollment)}
                          >
                            <Trash2 size={15} /> Cancel
                          </button>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel enrollment request?"
        message={cancelTarget ? `Your pending request for "${cancelTarget.course?.name}" will be withdrawn.` : ''}
        confirmLabel="Cancel Request"
        cancelLabel="Keep Request"
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
