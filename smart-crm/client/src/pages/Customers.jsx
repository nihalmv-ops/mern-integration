import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, UserPlus } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerTable from '../components/customers/CustomerTable';
import CustomerViewModal from '../components/customers/CustomerViewModal';
import ConfirmModal from '../components/common/ConfirmModal';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { deleteCustomer, getCustomers } from '../services/customerService';
import { useNotification } from '../context/NotificationContext';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name (A–Z)' },
  { value: 'name:desc', label: 'Name (Z–A)' },
  { value: 'status:asc', label: 'Status (A–Z)' },
];

export default function Customers() {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const { showSuccess, showError } = useNotification();

  const [customers, setCustomers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState(urlSearch);
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  useEffect(() => {
    setSearchQuery(urlSearch);
    setCurrentPage(1);
  }, [urlSearch]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    const [sortBy, order] = sortOption.split(':');

    try {
      const data = await getCustomers({
        search: searchQuery,
        status: statusFilter,
        sortBy,
        order,
        page: currentPage,
        limit: PAGE_SIZE,
      });

      setCustomers(data.customers || []);
      setTotalCount(data.total || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      const message = err.message || 'Failed to load customers';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, sortOption, currentPage, showError]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (event) => {
    setSortOption(event.target.value);
    setCurrentPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;
    const target = customerToDelete;
    setCustomerToDelete(null);

    try {
      await deleteCustomer(target._id);
      showSuccess(`Customer "${target.name}" deleted successfully.`);

      if (customers.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        fetchCustomers();
      }
    } catch (err) {
      showError(err.message || 'Failed to delete customer');
    }
  };

  return (
    <DashboardLayout title="Customers" showSearch={false}>
      <div className="space-y-5">
        {/* Toolbar: Search, Status Filter, Sort, Add Customer */}
        <Card padding="p-4">
          <search className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search by name, email, company, or phone..."
                  aria-label="Search customers"
                  className="block h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:flex">
                <select
                  aria-label="Filter by customer status"
                  value={statusFilter}
                  onChange={handleStatusChange}
                  className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none sm:w-40"
                >
                  <option value="All">All Statuses</option>
                  <option value="Lead">Lead</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

                <select
                  aria-label="Sort customers"
                  value={sortOption}
                  onChange={handleSortChange}
                  className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none sm:w-44"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Link to="/customers/add" className="shrink-0">
              <Button className="w-full xl:w-auto">
                <UserPlus className="h-4 w-4" />
                Add Customer
              </Button>
            </Link>
          </search>
        </Card>

        {error && (
          <Card className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <ErrorMessage message={error} className="w-full sm:flex-1" />
            <Button variant="secondary" size="sm" onClick={fetchCustomers}>
              Retry
            </Button>
          </Card>
        )}

        {loading ? (
          <Card>
            <LoadingSpinner size="lg" label="Loading customers..." />
          </Card>
        ) : (
          <CustomerTable
            customers={customers}
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={setCurrentPage}
            onView={(customer) => setSelectedCustomer(customer)}
            onDeleteRequest={(customer) => setCustomerToDelete(customer)}
          />
        )}
      </div>

      {/* View Customer Details Modal */}
      <CustomerViewModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(customerToDelete)}
        title="Delete Customer"
        message={
          customerToDelete
            ? `Are you sure you want to permanently delete "${customerToDelete.name}"? This action cannot be undone.`
            : ''
        }
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCustomerToDelete(null)}
      />
    </DashboardLayout>
  );
}
