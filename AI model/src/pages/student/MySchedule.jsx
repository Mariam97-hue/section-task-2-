import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CalendarDays, Clock, User } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import WeeklySchedule from '../../components/WeeklySchedule';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { formatDate, formatScheduleDays, formatScheduleTime, getCourseColor } from '../../utils/helpers';

export default function MySchedule() {
  const { currentUser } = useAuth();
  const { enrollments, getCourseById } = useData();

  const approved = useMemo(
    () =>
      enrollments
        .filter((e) => e.studentId === currentUser.id && e.status === 'approved' && e.schedule)
        .map((e) => ({ ...e, course: getCourseById(e.courseId) }))
        .filter((e) => e.course),
    [enrollments, currentUser.id, getCourseById],
  );

  // One calendar block per course per day.
  const scheduleItems = useMemo(
    () =>
      approved.flatMap((e) =>
        e.schedule.days.map((day) => ({
          id: `${e.id}-${day}`,
          day,
          courseName: e.course.name,
          instructor: e.course.instructor,
          startTime: e.schedule.startTime,
          endTime: e.schedule.endTime,
          startDate: e.schedule.startDate,
          color: getCourseColor(e.courseId),
        })),
      ),
    [approved],
  );

  return (
    <div className="page">
      <PageHeader title="My Schedule" description="Your weekly class timetable for approved courses." />

      {approved.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarDays}
            title="Your schedule is empty"
            message="Approved courses and their class times will appear here."
            action={
              <Link to="/student/courses" className="btn btn-primary">
                Browse Courses
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Weekly Timetable</h3>
                <p className="card-subtitle">
                  {scheduleItems.length} class session{scheduleItems.length === 1 ? '' : 's'} per week
                </p>
              </div>
            </div>
            <WeeklySchedule items={scheduleItems} />
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Enrolled Courses</h3>
                <p className="card-subtitle">Details of each assigned schedule</p>
              </div>
            </div>
            <div className="enrolled-grid">
              {approved.map((e) => (
                <div key={e.id} className={`enrolled-item border-${getCourseColor(e.courseId)}`}>
                  <p className="cell-title">{e.course.name}</p>
                  <ul className="course-meta">
                    <li>
                      <User size={15} /> {e.course.instructor}
                    </li>
                    <li>
                      <CalendarDays size={15} /> {formatScheduleDays(e.schedule)}
                    </li>
                    <li>
                      <Clock size={15} /> {formatScheduleTime(e.schedule)}
                    </li>
                    <li>
                      <Calendar size={15} /> Starts {formatDate(e.schedule.startDate)}
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
