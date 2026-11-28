import { useEffect, useState } from 'react';
import { BookOpen, User } from 'lucide-react';
import Modal from './Modal';
import FormField from './FormField';
import { DAY_FULL_NAMES, sortDays, todayISO, WEEK_DAYS } from '../utils/helpers';
import { hasErrors, validateSchedule } from '../utils/validation';

const DEFAULT_SCHEDULE = { startDate: '', days: [], startTime: '09:00', endTime: '10:30' };

/**
 * Used by the admin to approve a request (mode="approve")
 * or change the schedule of an approved enrollment (mode="edit").
 */
export default function ScheduleModal({ isOpen, onClose, onSubmit, enrollment, studentName, courseName, mode = 'approve' }) {
  const [values, setValues] = useState(DEFAULT_SCHEDULE);
  const [errors, setErrors] = useState({});
  const isEdit = mode === 'edit';

  useEffect(() => {
    if (isOpen) {
      setValues(
        enrollment?.schedule
          ? { ...enrollment.schedule, days: [...enrollment.schedule.days] }
          : { ...DEFAULT_SCHEDULE, startDate: todayISO() },
      );
      setErrors({});
    }
  }, [isOpen, enrollment]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const toggleDay = (day) => {
    setValues((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : sortDays([...prev.days, day]),
    }));
    setErrors((prev) => ({ ...prev, days: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateSchedule(values, isEdit);
    setErrors(validationErrors);
    if (!hasErrors(validationErrors)) onSubmit(values);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Course Schedule' : 'Approve Enrollment'}
      subtitle={isEdit ? 'Change the assigned class schedule.' : 'Assign a schedule to approve this request.'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="schedule-form" className={`btn ${isEdit ? 'btn-primary' : 'btn-success'}`}>
            {isEdit ? 'Save Schedule' : 'Approve & Assign'}
          </button>
        </>
      }
    >
      <div className="summary-box">
        <p>
          <User size={16} /> <strong>{studentName}</strong>
        </p>
        <p>
          <BookOpen size={16} /> {courseName}
        </p>
      </div>

      <form id="schedule-form" className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Course Start Date" htmlFor="schedule-start-date" error={errors.startDate} required>
          <input
            id="schedule-start-date"
            name="startDate"
            type="date"
            className="input"
            min={isEdit ? undefined : todayISO()}
            value={values.startDate}
            onChange={handleChange}
          />
        </FormField>

        <FormField label="Course Days" error={errors.days} required>
          <div className="day-picker" role="group" aria-label="Course days">
            {WEEK_DAYS.map((day) => {
              const selected = values.days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  className={`day-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  title={DAY_FULL_NAMES[day]}
                  onClick={() => toggleDay(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </FormField>

        <div className="form-row">
          <FormField label="Start Time" htmlFor="schedule-start-time" error={errors.startTime} required>
            <input
              id="schedule-start-time"
              name="startTime"
              type="time"
              className="input"
              value={values.startTime}
              onChange={handleChange}
            />
          </FormField>
          <FormField label="End Time" htmlFor="schedule-end-time" error={errors.endTime} required>
            <input
              id="schedule-end-time"
              name="endTime"
              type="time"
              className="input"
              value={values.endTime}
              onChange={handleChange}
            />
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
