import { todayISO } from './helpers';

// Every validator returns an object of { fieldName: 'error message' }.
// An empty object means the form is valid.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s()-]+$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email).trim());
}

export function isValidPhone(phone) {
  const value = String(phone).trim();
  const digits = value.replace(/\D/g, '');
  return PHONE_REGEX.test(value) && digits.length >= 7 && digits.length <= 15;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}

/**
 * @param {object} values  { name, email, phone }
 * @param {function} isEmailTaken  (email) => boolean
 */
export function validateStudent(values, isEmailTaken) {
  const errors = {};
  const name = values.name.trim();

  if (!name) errors.name = 'Full name is required.';
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';

  if (!values.email.trim()) errors.email = 'Email is required.';
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.';
  else if (isEmailTaken(values.email)) errors.email = 'This email is already in use.';

  if (!values.phone.trim()) errors.phone = 'Phone number is required.';
  else if (!isValidPhone(values.phone)) errors.phone = 'Enter a valid phone number (7–15 digits).';

  return errors;
}

/**
 * @param {object} values  course form values
 * @param {number} minSeats  approved students already in the course (seats can't go below this)
 */
export function validateCourse(values, minSeats = 0) {
  const errors = {};

  if (!values.name.trim()) errors.name = 'Course name is required.';
  else if (values.name.trim().length < 3) errors.name = 'Course name must be at least 3 characters.';

  if (!values.description.trim()) errors.description = 'Description is required.';
  else if (values.description.trim().length < 10)
    errors.description = 'Description must be at least 10 characters.';

  if (!values.instructor.trim()) errors.instructor = 'Instructor name is required.';

  if (!values.duration.trim()) errors.duration = 'Duration is required (e.g. "8 weeks").';

  const seats = Number(values.seats);
  if (values.seats === '' || values.seats === null) errors.seats = 'Number of seats is required.';
  else if (!Number.isInteger(seats) || seats < 1) errors.seats = 'Seats must be a whole number of at least 1.';
  else if (seats > 500) errors.seats = 'Seats cannot exceed 500.';
  else if (seats < minSeats)
    errors.seats = `${minSeats} student(s) are already approved. Seats cannot be lower than that.`;

  if (!['active', 'inactive'].includes(values.status)) errors.status = 'Please select a status.';

  return errors;
}

/**
 * @param {object} values  { startDate, days, startTime, endTime }
 * @param {boolean} allowPastDate  editing an existing schedule may keep a past start date
 */
export function validateSchedule(values, allowPastDate = false) {
  const errors = {};

  if (!values.startDate) errors.startDate = 'Start date is required.';
  else if (!allowPastDate && values.startDate < todayISO())
    errors.startDate = 'Start date cannot be in the past.';

  if (!values.days.length) errors.days = 'Select at least one class day.';

  if (!values.startTime) errors.startTime = 'Start time is required.';
  if (!values.endTime) errors.endTime = 'End time is required.';
  else if (values.startTime && values.endTime <= values.startTime)
    errors.endTime = 'End time must be after the start time.';

  return errors;
}
