import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  ArrowRight,
  Info,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import StatusBadge from '../components/customers/StatusBadge';
import { TEMP_CUSTOMERS } from '../utils/mockData';
import { formatDate } from '../utils/formatDate';

export default function Dashboard() {
  // Temporary UI statistics computed from mock data (Phase 8/9 will fetch live backend counts)
  const totalCustomers = TEMP_CUSTOMERS.length;
  const activeCustomers = TEMP_CUSTOMERS.filter(
    (c) => c.status === 'Active'
  ).length;
  const leadCustomers = TEMP_CUSTOMERS.filter((c) => c.status === 'Lead').length;
  const inactiveCustomers = TEMP_CUSTOMERS.filter(
    (c) => c.status === 'Inactive'
  ).length;

  const recentCustomers = TEMP_CUSTOMERS.slice(0, 4);

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Phase 7 Temporary Data Notice */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Info className="h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              <strong>Phase 7 UI Preview:</strong> Summary cards and recent
              customers currently display temporary sample data.
            </span>
          </div>
          <Link to="/customers/add" className="shrink-0">
            <Button size="sm">
              <UserPlus className="h-4 w-4" />
              Add Customer
            </Button>
          </Link>
        </div>

        {/* Summary Cards */}
        <section
          aria-label="Customer summary statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            title="Total Customers"
            value={totalCustomers}
            subtitle="All records (preview data)"
            icon={Users}
            accentClass="bg-indigo-50 text-indigo-600"
          />
          <StatCard
            title="Active Customers"
            value={activeCustomers}
            subtitle="Currently engaged"
            icon={UserCheck}
            accentClass="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            title="Leads"
            value={leadCustomers}
            subtitle="Pending follow-up"
            icon={UserPlus}
            accentClass="bg-amber-50 text-amber-600"
          />
          <StatCard
            title="Inactive Customers"
            value={inactiveCustomers}
            subtitle="Paused or archived"
            icon={UserMinus}
            accentClass="bg-slate-100 text-slate-600"
          />
        </section>

        {/* Recent Customers Preview */}
        <Card padding="p-0">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Customers
              </h2>
              <p className="text-xs text-slate-500">
                Latest sample records in your CRM pipeline
              </p>
            </div>
            <Link
              to="/customers"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200">
            {recentCustomers.map((customer) => (
              <div
                key={customer._id}
                className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium text-slate-900">{customer.name}</p>
                  <p className="text-xs text-slate-500">
                    {customer.company || 'Independent'} • {customer.email}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={customer.status} />
                  <span className="text-xs text-slate-500">
                    {formatDate(customer.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
