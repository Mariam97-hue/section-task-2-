import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getHomePath } from '../utils/helpers';
import { hasErrors, validateLogin } from '../utils/validation';

const DEMO_ACCOUNTS = [
  { role: 'admin', label: 'Admin', icon: ShieldCheck, email: 'admin@example.com', password: 'admin123' },
  { role: 'student', label: 'Student', icon: UserRound, email: 'student@example.com', password: 'student123' },
];

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateLogin(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    const result = login(values.email, values.password);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }

    showToast(`Welcome back, ${result.user.name.split(' ')[0]}!`);
    // Return to the page the user originally tried to open, if it belongs to their role.
    const home = getHomePath(result.user.role);
    const from = location.state?.from;
    navigate(from && from.startsWith(home) ? from : home, { replace: true });
  };

  const fillDemo = (account) => {
    setValues({ email: account.email, password: account.password });
    setErrors({});
    setFormError('');
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="brand brand-light">
          <div className="brand-logo">
            <GraduationCap size={24} />
          </div>
          <p className="brand-name">EduManage</p>
        </div>
        <div className="login-hero-content">
          <h1>Manage students, courses and schedules in one place.</h1>
          <p>A simple, modern platform for administrators and students to handle course enrollment end to end.</p>
          <ul className="login-features">
            <li>
              <BookOpen size={18} /> Browse and manage courses
            </li>
            <li>
              <ClipboardCheck size={18} /> Request and approve enrollments
            </li>
            <li>
              <CalendarDays size={18} /> Assign and view weekly schedules
            </li>
          </ul>
        </div>
        <p className="login-hero-footer">Frontend demo · data is stored in your browser</p>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Sign in</h2>
            <p>Welcome back! Please enter your details.</p>
          </div>

          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} /> {formError}
            </div>
          )}

          <form className="form" onSubmit={handleSubmit} noValidate>
            <FormField label="Email" htmlFor="login-email" error={errors.email}>
              <div className="input-with-icon">
                <Mail size={18} />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  className="input"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={handleChange}
                />
              </div>
            </FormField>

            <FormField label="Password" htmlFor="login-password" error={errors.password}>
              <div className="input-with-icon">
                <Lock size={18} />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input"
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </FormField>

            <button type="submit" className="btn btn-primary btn-block btn-lg">
              Sign in
            </button>
          </form>

          <div className="demo-accounts">
            <p className="demo-title">Demo accounts — click to fill</p>
            <div className="demo-grid">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = account.icon;
                return (
                  <button key={account.role} type="button" className="demo-account" onClick={() => fillDemo(account)}>
                    <Icon size={20} />
                    <span>
                      <strong>{account.label}</strong>
                      <small>{account.email}</small>
                      <small>{account.password}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
