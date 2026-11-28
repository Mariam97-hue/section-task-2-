import { BookOpen, CheckCircle2, Clock, Hourglass, PlusCircle, User, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { getCourseColor } from '../utils/helpers';

/** Course card used on the student's "Browse Courses" page. */
export default function CourseCard({ course, availableSeats, enrollmentStatus, onEnroll }) {
  const isFull = availableSeats <= 0;

  let action;
  if (enrollmentStatus === 'approved') {
    action = (
      <button type="button" className="btn btn-success-soft btn-block" disabled>
        <CheckCircle2 size={16} /> Enrolled
      </button>
    );
  } else if (enrollmentStatus === 'pending') {
    action = (
      <button type="button" className="btn btn-warning-soft btn-block" disabled>
        <Hourglass size={16} /> Request Pending
      </button>
    );
  } else if (isFull) {
    action = (
      <button type="button" className="btn btn-secondary btn-block" disabled>
        Course Full
      </button>
    );
  } else {
    action = (
      <button type="button" className="btn btn-primary btn-block" onClick={() => onEnroll(course)}>
        <PlusCircle size={16} /> {enrollmentStatus === 'rejected' ? 'Request Again' : 'Enroll'}
      </button>
    );
  }

  let seatsClass = '';
  if (isFull) seatsClass = 'seats-full';
  else if (availableSeats <= 5) seatsClass = 'seats-low';

  return (
    <article className="course-card">
      <div className={`course-card-banner color-${getCourseColor(course.id)}`}>
        <BookOpen size={26} />
        {enrollmentStatus && <StatusBadge status={enrollmentStatus} />}
      </div>
      <div className="course-card-body">
        <h3 className="course-card-title">{course.name}</h3>
        <p className="course-card-desc">{course.description}</p>
        <ul className="course-meta">
          <li>
            <User size={15} /> {course.instructor}
          </li>
          <li>
            <Clock size={15} /> {course.duration}
          </li>
          <li className={seatsClass}>
            <Users size={15} /> {isFull ? 'No seats left' : `${availableSeats} of ${course.seats} seats available`}
          </li>
        </ul>
      </div>
      <div className="course-card-footer">{action}</div>
    </article>
  );
}
