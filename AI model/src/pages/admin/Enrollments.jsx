import { useMemo, useState } from 'react';
import { CalendarClock, Check, ClipboardList, Eye, X } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import FilterTabs from '../../components/FilterTabs';
import ConfirmDialog from '../../components/ConfirmDialog';
import ScheduleModal from '../../components/ScheduleModal';
import EnrollmentDetailsModal from '../../components/EnrollmentDetailsModal';
import { useData } from '../../hooks/useData';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatScheduleDays, formatScheduleTime, getInitials } from '../../utils/helpers';

export default function Enrollments() {
  const { enrollments, getStudentById, getCourseById, getAvailableSeats, approveEnrollment, rejectEnrollment } = useData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  // We store ids (not objects) so modals always show the latest data.
  const [detailsId, setDetailsId] = useState(null);
  const [scheduleTarget, setScheduleTarget] = useState(null); // { id, mode: 'approve' | 'edit' }
  const [rejectId, setRejectId] = useState(null);

  // Join each enrollment with its student and course.
  const rows = useMemo(
    () =>
      enrollments.map((e) => ({
        ...e,
        student: getStudentById(e.studentId),
        course: getCourseById(e.courseId),
      })),
    [enrollments, getStudentById, getCourseById],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows
      .filter(
        (r) =>
          !query ||
          r.student?.name.toLowerCase().includes(query) ||
          r.student?.email.toLowerCase().includes(query) ||
          r.course?.name.toLowerCase().includes(query),
      )
      .filter((r) => statusFilter === 'all' || r.status === statusFilter)
      .sort((a, b) => {
        // Pending first, then newest requests.
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (b.status === 'pending' && a.status !== 'pending') return 1;
        return b.requestDate.localeCompare(a.requestDate);
      });
  }, [rows, search, statusFilter]);

  const countBy = (status) => enrollments.filter((e) => e.status === status).length;
  const statusTabs = [
    { value: 'all', label: 'All', count: enrollments.length },
    { value: 'pending', label: 'Pending', count: countBy('pending') },
    { value: 'approved', label: 'Approved', count: countBy('approved') },
    { value: 'rejected', label: 'Rejected', count: countBy('rejected') },
  ];

  const detailsRow = rows.find((r) => r.id === detailsId) ?? null;
  const scheduleRow = rows.find((r) => r.id === scheduleTarget?.id) ?? null;
  const rejectRow = rows.find((r) => r.id === rejectId) ?? null;

  const openApprove = (id) => {
    setDetailsId(null);
    setScheduleTarget({ id, mode: 'approve' });
  };

  const openEditSchedule = (id) => {
    setDetailsId(null);
    setScheduleTarget({ id, mode: 'edit' });
  };

  const openReject = (id) => {
    setDetailsId(null);
    setRejectId(id);
  };

  const handleScheduleSubmit = (schedule) => {
    const result = approveEnrollment(scheduleTarget.id, schedule);
    showToast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) setScheduleTarget(null);
  };

  const handleReject = () => {
    rejectEnrollment(rejectId);
    showToast(`Request from ${rejectRow?.student?.name ?? 'student'} was rejected.`, 'warning');
    setRejectId(null);
  };

  return (
    <div className="page">
      <PageHeader title="Enrollments" description="Review enrollment requests, approve students and assign schedules." />

      <section className="card">
        <div className="toolbar">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by student or course..."
            label="Search enrollments"
          />
          <FilterTabs options={statusTabs} value={statusFilter} onChange={setStatusFilter} label="Filter by status" />
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No enrollments found"
            message={enrollments.length === 0 ? 'Student requests will appear here.' : 'Try a different search or filter.'}
          />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Request Date</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="cell-user">
                        <div className="avatar avatar-sm">{getInitials(row.student?.name)}</div>
                        <div>
                          <p className="cell-title">{row.student?.name ?? 'Unknown student'}</p>
                          <p className="cell-subtitle">{row.student?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="cell-title">{row.course?.name ?? 'Unknown course'}</p>
                      <p className="cell-subtitle">{row.course?.instructor}</p>
                    </td>
                    <td>{formatDate(row.requestDate)}</td>
                    <td>
                      {row.schedule ? (
                        <>
                          <p className="cell-title">{formatScheduleDays(row.schedule)}</p>
                          <p className="cell-subtitle">
                            {formatScheduleTime(row.schedule)} · from {formatDate(row.schedule.startDate)}
                          </p>
                        </>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={row.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => setDetailsId(row.id)}
                          aria-label="View details"
                          title="View details"
                        >
                          <Eye size={17} />
                        </button>
                        {row.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="icon-btn icon-btn-success"
                              onClick={() => openApprove(row.id)}
                              aria-label="Approve request"
                              title="Approve"
                            >
                              <Check size={17} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn-danger"
                              onClick={() => openReject(row.id)}
                              aria-label="Reject request"
                              title="Reject"
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}
                        {row.status === 'approved' && (
                          <button
                            type="button"
                            className="icon-btn icon-btn-primary"
                            onClick={() => openEditSchedule(row.id)}
                            aria-label="Edit schedule"
                            title="Edit schedule"
                          >
                            <CalendarClock size={17} />
                          </button>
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

      <EnrollmentDetailsModal
        isOpen={Boolean(detailsRow)}
        onClose={() => setDetailsId(null)}
        enrollment={detailsRow}
        student={detailsRow?.student}
        course={detailsRow?.course}
        availableSeats={detailsRow ? getAvailableSeats(detailsRow.courseId) : 0}
        onApprove={() => openApprove(detailsRow.id)}
        onReject={() => openReject(detailsRow.id)}
        onEditSchedule={() => openEditSchedule(detailsRow.id)}
      />

      <ScheduleModal
        isOpen={Boolean(scheduleRow)}
        onClose={() => setScheduleTarget(null)}
        onSubmit={handleScheduleSubmit}
        enrollment={scheduleRow}
        mode={scheduleTarget?.mode}
        studentName={scheduleRow?.student?.name ?? ''}
        courseName={scheduleRow?.course?.name ?? ''}
      />

      <ConfirmDialog
        isOpen={Boolean(rejectRow)}
        title="Reject enrollment request?"
        message={
          rejectRow
            ? `${rejectRow.student?.name ?? 'This student'}'s request for "${rejectRow.course?.name ?? 'this course'}" will be rejected.`
            : ''
        }
        confirmLabel="Reject Request"
        onConfirm={handleReject}
        onCancel={() => setRejectId(null)}
      />
    </div>
  );
}
