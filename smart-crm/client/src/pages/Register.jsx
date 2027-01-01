import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Eye, EyeOff } from 'lucide-react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (fieldName, value, currentData = formData) => {
    const trimmed = (value || '').trim();

    if (fieldName === 'name') {
      if (!trimmed) return 'Full name is required';
      if (trimmed.length < 2) return 'Full name must be at least 2 characters';
      if (trimmed.length > 100) return 'Full name cannot exceed 100 characters';
    }

    if (fieldName === 'email') {
      if (!trimmed) return 'Email address is required';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
    }

    if (fieldName === 'password') {
      if (!value || !value.trim()) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
      if (new TextEncoder().encode(value).length > 72) {
        return 'Password cannot exceed 72 UTF-8 bytes';
      }
    }

    if (fieldName === 'confirmPassword') {
      if (!value) return 'Please confirm your password';
      if (value !== currentData.password) return 'Passwords do not match';
    }

    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (
      name === 'password' &&
      errors.confirmPassword &&
      updated.confirmPassword === value
    ) {
      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
    }
    if (apiError) setApiError('');
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const message = validateField(name, value, formData);
    if (message) {
      setErrors((prev) => ({ ...prev, [name]: message }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    const nextErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      password: validateField('password', formData.password),
      confirmPassword: validateField(
        'confirmPassword',
        formData.confirmPassword
      ),
    };

    const filtered = Object.fromEntries(
      Object.entries(nextErrors).filter(([, msg]) => Boolean(msg))
    );

    if (Object.keys(filtered).length > 0) {
      setErrors(filtered);
      const firstInvalid = Object.keys(filtered)[0];
      document.getElementById(`register-${firstInvalid}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      showSuccess('Account created successfully!');
      if (data?.token) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (error) {
      const message =
        error.message || 'Registration failed. Please try again.';
      setApiError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Create your SmartCRM account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Start organizing your customer pipeline cleanly.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {apiError && <ErrorMessage message={apiError} />}

            <Input
              id="register-name"
              name="name"
              label="Full Name"
              placeholder="Nihal MV"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              required
            />

            <Input
              id="register-email"
              name="email"
              type="email"
              label="Email Address"
              placeholder="you@example.com"
              autoComplete="username"
              spellCheck={false}
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              required
            />

            <Input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              placeholder="At least 8 characters"
              helperText="Use at least 8 characters."
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />

            <Input
              id="register-confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              label="Confirm Password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.confirmPassword}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-pressed={showConfirmPassword}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
