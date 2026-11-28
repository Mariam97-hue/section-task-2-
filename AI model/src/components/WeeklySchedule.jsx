import { Clock, User } from 'lucide-react';
import { DAY_FULL_NAMES, formatDate, formatTime, getDayName, todayISO, WEEK_DAYS } from '../utils/helpers';

/**
 * Weekly calendar grid (Mon → Sun).
 * items: [{ id, day, courseName, instructor, startTime, endTime, startDate, color }]
 */
export default function WeeklySchedule({ items }) {
  const todayName = getDayName(new Date());
  const today = todayISO();

  return (
    <div className="week-grid">
      {WEEK_DAYS.map((day) => {
        const dayItems = items
          .filter((item) => item.day === day)
          .sort((a, b) => a.startTime.localeCompare(b.startTime));

        return (
          <div key={day} className={`week-day ${day === todayName ? 'is-today' : ''}`}>
            <div className="week-day-header">
              <span className="week-day-name">{DAY_FULL_NAMES[day]}</span>
              <span className="week-day-short">{day}</span>
              {day === todayName && <span className="today-pill">Today</span>}
            </div>
            <div className="week-day-body">
              {dayItems.length === 0 ? (
                <p className="week-empty">No classes</p>
              ) : (
                dayItems.map((item) => (
                  <div key={item.id} className={`class-block color-${item.color}`}>
                    <p className="class-time">
                      <Clock size={12} /> {formatTime(item.startTime)} – {formatTime(item.endTime)}
                    </p>
                    <p className="class-name">{item.courseName}</p>
                    <p className="class-instructor">
                      <User size={12} /> {item.instructor}
                    </p>
                    {item.startDate > today && <p className="class-note">Starts {formatDate(item.startDate)}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
