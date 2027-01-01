import { Link } from 'react-router-dom';
import { Mail, Calendar, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { TEMP_USER } from '../utils/mockData';
import { formatDate } from '../utils/formatDate';

export default function Profile() {
  const initials = TEMP_USER.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <DashboardLayout title="Profile">
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
              {initials}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                {TEMP_USER.name}
              </h2>
              <p className="text-sm text-slate-500">{TEMP_USER.role}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t border-slate-200 pt-5 text-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <Mail className="h-4 w-4 text-slate-400" />
              <dt className="w-28 font-medium text-slate-500">Email</dt>
              <dd>{TEMP_USER.email}</dd>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <Calendar className="h-4 w-4 text-slate-400" />
              <dt className="w-28 font-medium text-slate-500">Member since</dt>
              <dd>{formatDate(TEMP_USER.joinedAt)}</dd>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              <dt className="w-28 font-medium text-slate-500">Auth Status</dt>
              <dd>UI Preview (JWT integration in Phase 8)</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5">
            <Link to="/login">
              <Button variant="secondary">Preview Login Page</Button>
            </Link>
            <Link to="/register">
              <Button variant="secondary">Preview Register Page</Button>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
