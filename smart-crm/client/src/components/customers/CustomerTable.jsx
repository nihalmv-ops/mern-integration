import { Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../../utils/formatDate';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';
import { Link } from 'react-router-dom';

export default function CustomerTable({
  customers,
  currentPage,
  totalPages,
  totalCount,
  onPageChange,
  onView,
  onDeleteRequest,
}) {
  if (customers.length === 0) {
    return (
      <EmptyState
        title="No matching customers"
        description="Try adjusting your search keywords or status filter, or add a new customer record."
        action={
          <Link to="/customers/add">
            <Button>Add Customer</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop & Tablet Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5">
                  Customer
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Phone
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Company
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Created
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {customers.map((customer) => (
                <tr
                  key={customer._id}
                  className="transition-colors hover:bg-slate-50/75"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-900">
                      {customer.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {customer.email}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {customer.phone}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {customer.company || '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={customer.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView(customer)}
                        aria-label={`View ${customer.name}`}
                        title="View details"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <Link
                        to={`/customers/edit/${customer._id}`}
                        aria-label={`Edit ${customer.name}`}
                        title="Edit customer"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(customer)}
                        aria-label={`Delete ${customer.name}`}
                        title="Delete customer"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Responsive Card List */}
      <div className="space-y-3 md:hidden">
        {customers.map((customer) => (
          <div
            key={customer._id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">
                  {customer.name}
                </h3>
                <p className="text-xs text-slate-500">{customer.email}</p>
              </div>
              <StatusBadge status={customer.status} />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div>
                <dt className="font-medium text-slate-400">Phone</dt>
                <dd className="mt-0.5">{customer.phone}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-400">Company</dt>
                <dd className="mt-0.5">{customer.company || '—'}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-400">Created</dt>
                <dd className="mt-0.5">{formatDate(customer.createdAt)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onView(customer)}
              >
                <Eye className="h-3.5 w-3.5" />
                View
              </Button>
              <Link to={`/customers/edit/${customer._id}`}>
                <Button size="sm" variant="secondary">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </Link>
              <Button
                size="sm"
                variant="danger"
                onClick={() => onDeleteRequest(customer)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm sm:flex-row">
        <p className="text-slate-600">
          Showing page <span className="font-semibold">{currentPage}</span> of{' '}
          <span className="font-semibold">{Math.max(totalPages, 1)}</span> (
          {totalCount} total)
        </p>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
