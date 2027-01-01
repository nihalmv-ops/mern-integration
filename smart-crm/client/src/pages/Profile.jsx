import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Calendar, ShieldCheck, LogOut, Hash } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getCurrentUser } from '../services/authService';
import { formatDate } from '../utils/formatDate';

export default function Profile() {
  const { user, logout } = useAuth();
  const { showInfo, showError } = useNotification();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getCurrentUser();
        if (isActive && data?.user) {
          setProfileUser(data.user);
        }
      } catch (err) {
        if (isActive) {
          const message = err.message || 'Unable to load profile details';
          setError(message);
          showError(message);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [showError]);

  const activeUser = profileUser || user;
  const displayName = activeUser?.name || 'SmartCRM User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logout();
    showInfo('You have been signed out.');
    navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout title="Profile">
      <div className="mx-auto max-w-2xl space-y-6">
        {loading && !activeUser ? (
          <Card>
            <LoadingSpinner label="Loading profile..." />
          </Card>
        ) : (
          <Card>
            {error && <ErrorMessage message={error} className="mb-4" />}

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
                {initials || 'U'}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {displayName}
                </h2>
                <p className="text-sm text-slate-500">
                  Authenticated SmartCRM Account
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-4 border-t border-slate-200 pt-5 text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Hash className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="w-28 shrink-0 font-medium text-slate-500">
                  User ID
                </dt>
                <dd className="break-all font-mono text-xs sm:text-sm">
                  {activeUser?._id || '—'}
                </dd>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="w-28 shrink-0 font-medium text-slate-500">
                  Email
                </dt>
                <dd className="break-all">{activeUser?.email || '—'}</dd>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="w-28 shrink-0 font-medium text-slate-500">
                  Member since
                </dt>
                <dd>
                  {activeUser?.createdAt
                    ? formatDate(activeUser.createdAt)
                    : '—'}
                </dd>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />
                <dt className="w-28 shrink-0 font-medium text-slate-500">
                  Auth Status
                </dt>
                <dd>Signed in with JWT Bearer authentication</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5">
              <Button variant="danger" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
