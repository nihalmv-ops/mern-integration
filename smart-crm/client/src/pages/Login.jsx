import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Eye, EyeOff } from 'lucide-react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import ErrorMessage from '../components/common/ErrorMessage';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [uiNotice, setUiNotice] = useState('');

  const validateField = (name, value) => {
    const trimmed = (value || '').trim();
    if (name === 'email') {
      if (!trimmed) return 'Email address is required';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
    }
    if (name === 'password') {
      if (!value || !value.trim()) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (uiNotice) setUiNotice('');
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const message = validateField(name, value);
    if (message) {
      setErrors((prev) => ({ ...prev, [name]: message }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {
      email: validateField('email', formData.email),
      password: validateField('password', formData.password),
    };
    const filtered = Object.fromEntries(
      Object.entries(nextErrors).filter(([, msg]) => Boolean(msg))
    );

    if (Object.keys(filtered).length > 0) {
      setErrors(filtered);
      const firstInvalid = Object.keys(filtered)[0];
      document.getElementById(`login-${firstInvalid}`)?.focus();
      return;
    }

    setUiNotice(
      'Form validation passed. Backend JWT login will be connected in Phase 8.'
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Sign in to SmartCRM
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your customers, leads, and follow-ups in one place.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {errors.form && <ErrorMessage message={errors.form} />}

            {uiNotice && (
              <div
                role="status"
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-3 text-sm text-indigo-800"
              >
                {uiNotice}
              </div>
            )}

            <Input
              id="login-email"
              name="email"
              type="email"
              label="Email Address"
              placeholder="demo@example.com"
              autoComplete="username"
              spellCheck={false}
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              required
            />

            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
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

            <Button type="submit" size="lg" className="w-full">
              Sign In
            </Button>
          </form>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
            <p>
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Create an account
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Phase 7 UI Preview:{' '}
              <Link
                to="/dashboard"
                className="font-medium text-slate-700 underline hover:text-indigo-600"
              >
                Go to Dashboard UI
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </main>
  );
}
