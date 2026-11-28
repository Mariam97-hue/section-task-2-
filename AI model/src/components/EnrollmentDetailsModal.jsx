import { Calendar, CalendarCheck, Clock, Mail, Phone, User, Users } from 'lucide-react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatDate, formatScheduleDays, formatScheduleTime } from '../utils/helpers';

/** Read-only view of one enrollment, with quick actions for the admin. */
export default function EnrollmentDetailsModal({
  isOpen,
  onClose,
  enrollment,
  student,
  course,
  availableSeats,
  onApprove,
  onReject,
  onEditSchedule,
}) {
  if (!enrollment) return null;
  const { status, schedule } = enrollment;

  let footer = (
    <button type="button" className="btn btn-secondary" onClick={onClose}>
      Close
    </button>
  );
  if (status === 'pending') {
    footer = (
      <>
        <button type="button" className="btn btn-danger-soft" onClick={onReject}>
          Reject
        </button>
        <button type="button" className="btn btn-success" onClick={onApprove}>
          Approve
        </button>
      </>
    );
  } else if (status === 'approved') {
    footer = (
      <>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn btn-primary" onClick={onEditSchedule}>
          Edit Schedule
        </button>
      </>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Enrollment Details" footer={footer}>
      <div className="details-status">
        <StatusBadge status={status} />
        <span className="muted">Requested on {formatDate(enrollment.requestDate)}</span>
      </div>

      <section className="details-section">
        <h3 className="details-heading">Student</h3>
        <dl className="details-list">
          <div>
            <dt><User size={15} /> Name</dt>
            <dd>{student?.name ?? 'Unknown student'}</dd>
          </div>
          <div>
            <dt><Mail size={15} /> Email</dt>
            <dd>{student?.email ?? '—'}</dd>
          </div>
          <div>
            <dt><Phone size={15} /> Phone</dt>
            <dd>{student?.phone ?? '—'}</dd>
          </div>
        </dl>
      </section>

      <section className="details-section">
        <h3 className="details-heading">Course</h3>
        <dl className="details-list">
          <div>
            <dt>Course</dt>
            <dd>{course?.name ?? 'Unknown course'}</dd>
          </div>
          <div>
            <dt><User size={15} /> Instructor</dt>
            <dd>{course?.instructor ?? '—'}</dd>
          </div>
          <div>
            <dt><Clock size={15} /> Duration</dt>
            <dd>{course?.duration ?? '—'}</dd>
          </div>
          <div>
            <dt><Users size={15} /> Seats</dt>
            <dd>{course ? `${availableSeats} of ${course.seats} available` : '—'}</dd>
          </div>
        </dl>
      </section>

      <section className="details-section">
        <h3 className="details-heading">Schedule</h3>
        {schedule ? (
          <dl className="details-list">
            <div>
              <dt><Calendar size={15} /> Start Date</dt>
              <dd>{formatDate(schedule.startDate)}</dd>
            </div>
            <div>
              <dt><CalendarCheck size={15} /> Days</dt>
              <dd>{formatScheduleDays(schedule)}</dd>
            </div>
            <div>
              <dt><Clock size={15} /> Time</dt>
              <dd>{formatScheduleTime(schedule)}</dd>
            </div>
          </dl>
        ) : (
          <p className="muted">
            {status === 'rejected'
              ? `This request was rejected on ${formatDate(enrollment.reviewedDate)}.`
              : 'No schedule assigned yet. Approve the request to assign one.'}
          </p>
        )}
      </section>
    </Modal>
  );
}
