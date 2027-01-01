import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerForm from '../components/customers/CustomerForm';
import { createCustomer } from '../services/customerService';
import { useNotification } from '../context/NotificationContext';

export default function AddCustomer() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleCreate = async (payload) => {
    setIsSubmitting(true);
    setApiError('');
    try {
      await createCustomer(payload);
      showSuccess('Customer added successfully!');
      navigate('/customers');
    } catch (error) {
      const message = error.message || 'Failed to add customer';
      setApiError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Add Customer">
      <div className="mx-auto max-w-3xl space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            New Customer Record
          </h2>
          <p className="text-sm text-slate-500">
            Enter customer contact details, status, and follow-up notes.
          </p>
        </div>

        <CustomerForm
          submitLabel="Add Customer"
          isSubmitting={isSubmitting}
          apiError={apiError}
          onSubmit={handleCreate}
          onCancel={() => navigate('/customers')}
        />
      </div>
    </DashboardLayout>
  );
}
