import { useEffect, useState } from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import Card from '../common/Card';
import ErrorMessage from '../common/ErrorMessage';

const STATUS_OPTIONS = [
  { value: 'Lead', label: 'Lead' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(?=(?:.*\d){7,15})[+\d\s()-]{7,20}$/;

const EMPTY_VALUES = {
  name: '',
  email: '',
  phone: '',
  company: '',
  status: 'Lead',
  notes: '',
};

export default function CustomerForm({
  initialValues = EMPTY_VALUES,
  submitLabel = 'Save Customer',
  isSubmitting = false,
  apiError = '',
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(initialValues);
  }, [initialValues]);

  const validateField = (fieldName, value) => {
    const trimmed = (value || '').trim();

    if (fieldName === 'name') {
      if (!trimmed) return 'Customer name is required';
      if (trimmed.length < 2) return 'Name must be at least 2 characters';
      if (trimmed.length > 100) return 'Name cannot exceed 100 characters';
    }

    if (fieldName === 'email') {
      if (!trimmed) return 'Email address is required';
      if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address';
    }

    if (fieldName === 'phone') {
      if (!trimmed) return 'Phone number is required';
      if (!PHONE_REGEX.test(trimmed)) {
        return 'Enter a valid phone number (7 to 15 digits)';
      }
    }

    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const message = validateField(name, value);
    if (message) {
      setErrors((prev) => ({ ...prev, [name]: message }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      phone: validateField('phone', formData.phone),
    };

    const filteredErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, msg]) => Boolean(msg))
    );

    if (Object.keys(filteredErrors).length > 0) {
      setErrors(filteredErrors);
      const firstInvalidKey = Object.keys(filteredErrors)[0];
      document.getElementById(`customer-${firstInvalidKey}`)?.focus();
      return;
    }

    if (onSubmit) {
      await onSubmit({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        company: (formData.company || '').trim(),
        status: formData.status || 'Lead',
        notes: (formData.notes || '').trim(),
      });
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {apiError && <ErrorMessage message={apiError} />}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            id="customer-name"
            name="name"
            label="Customer Name"
            placeholder="e.g. Rahul Kumar"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
            required
          />

          <Input
            id="customer-email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="e.g. rahul@example.com"
            autoComplete="email"
            spellCheck={false}
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            required
          />

          <Input
            id="customer-phone"
            name="phone"
            type="tel"
            label="Phone Number"
            placeholder="e.g. +91 9876543210"
            autoComplete="tel"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.phone}
            required
          />

          <Input
            id="customer-company"
            name="company"
            label="Company"
            placeholder="e.g. ABC Technologies"
            autoComplete="organization"
            value={formData.company}
            onChange={handleChange}
          />

          <Select
            id="customer-status"
            name="status"
            label="Status"
            value={formData.status}
            onChange={handleChange}
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="customer-notes"
            className="block text-sm font-medium text-slate-700"
          >
            Notes
          </label>
          <textarea
            id="customer-notes"
            name="notes"
            rows={4}
            value={formData.notes}
            onChange={handleChange}
            placeholder="Add follow-up details, deal notes, or requirements..."
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-indigo-600"
          />
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
