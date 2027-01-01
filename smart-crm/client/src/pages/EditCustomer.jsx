import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerForm from '../components/customers/CustomerForm';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { getCustomerById, updateCustomer } from '../services/customerService';
import { useNotification } from '../context/NotificationContext';

export default function EditCustomer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadCustomer = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getCustomerById(id);
        if (isActive) {
          setCustomer(data.customer || null);
        }
      } catch (error) {
        if (isActive) {
          const message = error.message || 'Customer could not be loaded';
          setLoadError(message);
          showError(message);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadCustomer();

    return () => {
      isActive = false;
    };
  }, [id, showError]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await updateCustomer(id, payload);
      showSuccess('Customer updated successfully!');
      navigate('/customers');
    } catch (error) {
      const message = error.message || 'Failed to update customer';
      setSubmitError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Edit Customer">
      <div className="mx-auto max-w-3xl space-y-4">
        {loading ? (
          <Card>
            <LoadingSpinner label="Loading customer details..." />
          </Card>
        ) : loadError ? (
          <Card className="space-y-4">
            <ErrorMessage message={loadError} />
            <Link to="/customers">
              <Button variant="secondary">Back to Customers</Button>
            </Link>
          </Card>
        ) : !customer ? (
          <EmptyState
            title="Customer not found"
            description="No customer matches this ID in your account."
            action={
              <Link to="/customers">
                <Button variant="secondary">Back to Customers</Button>
              </Link>
            }
          />
        ) : (
          <>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Update {customer.name}
              </h2>
              <p className="text-sm text-slate-500">
                Modify customer contact information, status, or notes.
              </p>
            </div>

            <CustomerForm
              initialValues={{
                name: customer.name || '',
                email: customer.email || '',
                phone: customer.phone || '',
                company: customer.company || '',
                status: customer.status || 'Lead',
                notes: customer.notes || '',
              }}
              submitLabel="Update Customer"
              isSubmitting={isSubmitting}
              apiError={submitError}
              onSubmit={handleUpdate}
              onCancel={() => navigate('/customers')}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
