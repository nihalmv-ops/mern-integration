import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerForm from '../components/customers/CustomerForm';

export default function AddCustomer() {
  const navigate = useNavigate();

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
          onCancel={() => navigate('/customers')}
        />
      </div>
    </DashboardLayout>
  );
}
