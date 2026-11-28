import { useEffect, useState } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import { useData } from '../hooks/useData';
import { hasErrors, validateCourse } from '../utils/validation';

const EMPTY_FORM = {
  name: '',
  description: '',
  instructor: '',
  duration: '',
  seats: '',
  status: 'active',
};

/** Add / edit course form. Pass `course` to edit, or null to add. */
export default function CourseFormModal({ isOpen, onClose, onSubmit, course }) {
  const { getApprovedCount } = useData();
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(course);
  const approvedCount = course ? getApprovedCount(course.id) : 0;

  useEffect(() => {
    if (isOpen) {
      setValues(course ? { ...course, seats: String(course.seats) } : EMPTY_FORM);
      setErrors({});
    }
  }, [isOpen, course]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateCourse(values, approvedCount);
    setErrors(validationErrors);
    if (!hasErrors(validationErrors)) onSubmit(values);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit Course' : 'Add New Course'}
      subtitle={isEdit ? 'Update the course details.' : 'Fill in the details to publish a new course.'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="course-form" className="btn btn-primary">
            {isEdit ? 'Save Changes' : 'Add Course'}
          </button>
        </>
      }
    >
      <form id="course-form" className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Course Name" htmlFor="course-name" error={errors.name} required>
          <input
            id="course-name"
            name="name"
            className="input"
            value={values.name}
            onChange={handleChange}
            placeholder="e.g. Introduction to Web Development"
            autoFocus
          />
        </FormField>

        <FormField label="Description" htmlFor="course-description" error={errors.description} required>
          <textarea
            id="course-description"
            name="description"
            className="input textarea"
            rows={3}
            value={values.description}
            onChange={handleChange}
            placeholder="What will students learn in this course?"
          />
        </FormField>

        <div className="form-row">
          <FormField label="Instructor Name" htmlFor="course-instructor" error={errors.instructor} required>
            <input
              id="course-instructor"
              name="instructor"
              className="input"
              value={values.instructor}
              onChange={handleChange}
              placeholder="e.g. Dr. Alan Brooks"
            />
          </FormField>
          <FormField label="Duration" htmlFor="course-duration" error={errors.duration} required>
            <input
              id="course-duration"
              name="duration"
              className="input"
              value={values.duration}
              onChange={handleChange}
              placeholder="e.g. 8 weeks"
            />
          </FormField>
        </div>

        <div className="form-row">
          <FormField
            label="Total Seats"
            htmlFor="course-seats"
            error={errors.seats}
            hint={isEdit ? `${approvedCount} seat(s) currently taken by approved students.` : undefined}
            required
          >
            <input
              id="course-seats"
              name="seats"
              type="number"
              min="1"
              max="500"
              className="input"
              value={values.seats}
              onChange={handleChange}
              placeholder="e.g. 30"
            />
          </FormField>
          <FormField label="Course Status" htmlFor="course-status" error={errors.status} required>
            <select id="course-status" name="status" className="input" value={values.status} onChange={handleChange}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
