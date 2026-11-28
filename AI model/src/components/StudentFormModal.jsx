import { useEffect, useState } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import { useData } from '../hooks/useData';
import { hasErrors, validateStudent } from '../utils/validation';
import { DEFAULT_STUDENT_PASSWORD } from '../data/mockData';

const EMPTY_FORM = { name: '', email: '', phone: '' };

/** Add / edit student form. Pass `student` to edit, or null to add. */
export default function StudentFormModal({ isOpen, onClose, onSubmit, student }) {
  const { isEmailTaken } = useData();
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const isEdit = Boolean(student);

  // Reset the form each time the modal opens.
  useEffect(() => {
    if (isOpen) {
      setValues(student ? { name: student.name, email: student.email, phone: student.phone } : EMPTY_FORM);
      setErrors({});
    }
  }, [isOpen, student]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateStudent(values, (email) => isEmailTaken(email, student?.id));
    setErrors(validationErrors);
    if (!hasErrors(validationErrors)) onSubmit(values);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Student' : 'Add New Student'}
      subtitle={isEdit ? 'Update the student’s information.' : 'Create a new student account.'}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="student-form" className="btn btn-primary">
            {isEdit ? 'Save Changes' : 'Add Student'}
          </button>
        </>
      }
    >
      <form id="student-form" className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Full Name" htmlFor="student-name" error={errors.name} required>
          <input
            id="student-name"
            name="name"
            className="input"
            value={values.name}
            onChange={handleChange}
            placeholder="e.g. Jane Doe"
            autoFocus
          />
        </FormField>
        <FormField label="Email" htmlFor="student-email" error={errors.email} required>
          <input
            id="student-email"
            name="email"
            type="email"
            className="input"
            value={values.email}
            onChange={handleChange}
            placeholder="jane.doe@example.com"
          />
        </FormField>
        <FormField label="Phone Number" htmlFor="student-phone" error={errors.phone} required>
          <input
            id="student-phone"
            name="phone"
            type="tel"
            className="input"
            value={values.phone}
            onChange={handleChange}
            placeholder="(555) 123-4567"
          />
        </FormField>
        {!isEdit && (
          <p className="form-note">
            The student can log in with this email and the default password{' '}
            <code>{DEFAULT_STUDENT_PASSWORD}</code>.
          </p>
        )}
      </form>
    </Modal>
  );
}
