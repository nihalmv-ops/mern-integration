import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Header({
  title,
  onMenuOpen,
  isMenuOpen,
  showSearch = true,
}) {
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleQuickSearch = (event) => {
    event.preventDefault();
    const query = quickSearch.trim();
    if (query) {
      navigate(`/customers?search=${encodeURIComponent(query)}`);
    } else {
      navigate('/customers');
    }
  };

  const displayName = user?.name || 'SmartCRM User';
  const displayEmail = user?.email || '';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-sidebar"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {showSearch && (
          <search className="hidden md:block">
            <form onSubmit={handleQuickSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search customers..."
                aria-label="Quick search customers"
                className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none lg:w-64"
              />
            </form>
          </search>
        )}

        <Link
          to="/profile"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
            {initials || 'U'}
          </span>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-tight text-slate-900">
              {displayName}
            </p>
            {displayEmail && (
              <p className="text-xs text-slate-500">{displayEmail}</p>
            )}
          </div>
        </Link>
      </div>
    </header>
  );
}
