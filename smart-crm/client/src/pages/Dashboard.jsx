import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart';
import CustomerGrowthChart from '../components/dashboard/CustomerGrowthChart';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/customers/StatusBadge';
import { getCustomerStats } from '../services/customerService';
import { useNotification } from '../context/NotificationContext';
import { formatDate } from '../utils/formatDate';

export default function Dashboard() {
  const { showError } = useNotification();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCustomerStats();
      setStats(data);
    } catch (err) {
      const message = err.message || 'Failed to load dashboard statistics';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const summary = stats?.summary || {
    total: 0,
    active: 0,
    leads: 0,
    inactive: 0,
  };
  const recentCustomers = stats?.recentCustomers || [];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              CRM Overview
            </h2>
            <p className="text-sm text-slate-500">
              Live customer metrics, analytics, and recent pipeline activity
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={fetchDashboardData}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link to="/customers/add">
              <Button size="sm">
                <UserPlus className="h-4 w-4" />
                Add Customer
              </Button>
            </Link>
          </div>
        </div>

        {loading && !stats ? (
          <Card>
            <LoadingSpinner size="lg" label="Loading dashboard analytics..." />
          </Card>
        ) : error && !stats ? (
          <Card className="space-y-4">
            <ErrorMessage message={error} />
            <Button variant="secondary" onClick={fetchDashboardData}>
              Try Again
            </Button>
          </Card>
        ) : (
          <>
            {error && <ErrorMessage message={error} />}

            {/* Summary Cards */}
            <section
              aria-label="Customer summary statistics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <StatCard
                title="Total Customers"
                value={summary.total}
                subtitle="All records in your account"
                icon={Users}
                accentClass="bg-indigo-50 text-indigo-600"
              />
              <StatCard
                title="Active Customers"
                value={summary.active}
                subtitle="Currently engaged clients"
                icon={UserCheck}
                accentClass="bg-emerald-50 text-emerald-600"
              />
              <StatCard
                title="Leads"
                value={summary.leads}
                subtitle="Pending conversion"
                icon={UserPlus}
                accentClass="bg-amber-50 text-amber-600"
              />
              <StatCard
                title="Inactive Customers"
                value={summary.inactive}
                subtitle="Paused or archived"
                icon={UserMinus}
                accentClass="bg-slate-100 text-slate-600"
              />
            </section>

            {/* Analytics Charts */}
            <section
              aria-label="Customer analytics charts"
              className="grid grid-cols-1 gap-6 lg:grid-cols-2"
            >
              <StatusDistributionChart
                distribution={stats?.statusDistribution || []}
                total={summary.total}
              />
              <CustomerGrowthChart
                monthlyGrowth={stats?.monthlyGrowth || []}
              />
            </section>

            {/* Recent 5 Customers */}
            <Card padding="p-0">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Recent Customers
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest 5 customer records added to your CRM
                  </p>
                </div>
                <Link to="/customers">
                  <Button variant="secondary" size="sm">
                    View all customers
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {recentCustomers.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="No customers yet"
                    description="Create your first customer record to see pipeline metrics and growth analytics."
                    action={
                      <Link to="/customers/add">
                        <Button>
                          <UserPlus className="h-4 w-4" />
                          Add First Customer
                        </Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <tr>
                        <th scope="col" className="px-6 py-3">
                          Name
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Email
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Company
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Created Date
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {recentCustomers.map((customer) => (
                        <tr
                          key={customer._id}
                          className="transition-colors hover:bg-slate-50/75"
                        >
                          <td className="whitespace-nowrap px-6 py-3.5 font-medium text-slate-900">
                            {customer.name}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                            {customer.email}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                            {customer.company || '—'}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5">
                            <StatusBadge status={customer.status} />
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-slate-500">
                            {formatDate(customer.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
