import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerForm from '../components/customers/CustomerForm';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { TEMP_CUSTOMERS } from '../utils/mockData';

export default function EditCustomer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const existingCustomer = TEMP_CUSTOMERS.find((item) => item._id === id);

  return (
    <DashboardLayout title="Edit Customer">
      <div className="mx-auto max-w-3xl space-y-4">
        {!existingCustomer ? (
          <EmptyState
            title="Customer not found"
            description="No temporary sample customer matches this ID."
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
                Update {existingCustomer.name}
              </h2>
              <p className="text-sm text-slate-500">
                Modify customer details below (temporary UI preview data).
              </p>
            </div>

            <CustomerForm
              initialValues={{
                name: existingCustomer.name,
                email: existingCustomer.email,
                phone: existingCustomer.phone,
                company: existingCustomer.company,
                status: existingCustomer.status,
                notes: existingCustomer.notes,
              }}
              submitLabel="Update Customer"
              onCancel={() => navigate('/customers')}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
