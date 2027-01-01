import { useEffect, useRef } from 'react';
import { X, Mail, Phone, Building2, Calendar, FileText } from 'lucide-react';
import StatusBadge from './StatusBadge';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatDate';

export default function CustomerViewModal({ customer, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (customer && !dialog.open) {
      dialog.showModal();
    } else if (!customer && dialog.open) {
      dialog.close();
    }
  }, [customer]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="view-customer-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-xl border border-slate-200 bg-white p-0 shadow-xl"
    >
      {customer && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h1
                id="view-customer-title"
                className="text-lg font-semibold text-slate-900"
              >
                {customer.name}
              </h1>
              <div className="mt-1.5">
                <StatusBadge status={customer.status} />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer details"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <dd>{customer.email}</dd>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" />
              <dd>{customer.phone}</dd>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
              <dd>{customer.company || 'No company listed'}</dd>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <dd>Added on {formatDate(customer.createdAt)}</dd>
            </div>
            <div className="flex items-start gap-3 pt-1 text-slate-700">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <dd className="rounded-lg bg-slate-50 p-3 text-slate-600 w-full">
                {customer.notes || 'No notes recorded.'}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex justify-end">
            <Button variant="secondary" onClick={onClose} autoFocus>
              Close
            </Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
