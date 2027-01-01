import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, UserPlus } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import CustomerTable from '../components/customers/CustomerTable';
import CustomerViewModal from '../components/customers/CustomerViewModal';
import ConfirmModal from '../components/common/ConfirmModal';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { TEMP_CUSTOMERS } from '../utils/mockData';

const PAGE_SIZE = 4;

export default function Customers() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [customers, setCustomers] = useState(TEMP_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesStatus =
        statusFilter === 'All' || customer.status === statusFilter;

      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        (customer.company || '').toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query)
      );
    });
  }, [customers, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredCustomers.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const paginatedCustomers = filteredCustomers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const handleConfirmDelete = () => {
    if (!customerToDelete) return;
    setCustomers((prev) =>
      prev.filter((item) => item._id !== customerToDelete._id)
    );
    setCustomerToDelete(null);
  };

  return (
    <DashboardLayout title="Customers" showSearch={false}>
      <div className="space-y-5">
        {/* Toolbar: Search, Status Filter, Add Customer */}
        <Card padding="p-4">
          <search className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

              <div className="sm:w-44">
                <select
                  aria-label="Filter by customer status"
                  value={statusFilter}
                  onChange={handleStatusChange}
                  className="block h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Lead">Lead</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <Link to="/customers/add" className="shrink-0">
              <Button className="w-full sm:w-auto">
                <UserPlus className="h-4 w-4" />
                Add Customer
              </Button>
            </Link>
          </search>
        </Card>

        {/* Customer Table / Mobile Cards + Pagination */}
        <CustomerTable
          customers={paginatedCustomers}
          currentPage={safePage}
          totalPages={totalPages}
          totalCount={filteredCustomers.length}
          onPageChange={setCurrentPage}
          onView={(customer) => setSelectedCustomer(customer)}
          onDeleteRequest={(customer) => setCustomerToDelete(customer)}
        />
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
            ? `Remove "${customerToDelete.name}" from this temporary Phase 7 preview list?`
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
