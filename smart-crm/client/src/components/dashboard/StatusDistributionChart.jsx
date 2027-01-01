import Card from '../common/Card';

const STATUS_META = {
  Active: {
    color: '#059669',
    barClass: 'bg-emerald-600',
    dotClass: 'bg-emerald-600',
  },
  Lead: {
    color: '#d97706',
    barClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
  },
  Inactive: {
    color: '#64748b',
    barClass: 'bg-slate-500',
    dotClass: 'bg-slate-500',
  },
};

export default function StatusDistributionChart({
  distribution = [],
  total = 0,
}) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = distribution.map((item) => {
    const percentage = total > 0 ? (item.count / total) * 100 : 0;
    const strokeLength = (percentage / 100) * circumference;
    const segment = {
      ...item,
      percentage: Math.round(percentage),
      strokeDasharray: `${strokeLength} ${circumference}`,
      strokeDashoffset: -cumulativeOffset,
      meta: STATUS_META[item.status] || STATUS_META.Inactive,
    };
    cumulativeOffset += strokeLength;
    return segment;
  });

  return (
    <Card className="h-full">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900">
          Customer Status Distribution
        </h2>
        <p className="text-xs text-slate-500">
          Breakdown of Active, Lead, and Inactive customers
        </p>
      </div>

      {total === 0 ? (
        <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
          Add customers to view status distribution.
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          {/* Accessible SVG Donut Chart */}
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 110 110"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Status distribution chart: ${segments
                .map((s) => `${s.status} ${s.count}`)
                .join(', ')}`}
            >
              <circle
                cx="55"
                cy="55"
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="12"
              />
              {segments.map(
                (seg) =>
                  seg.count > 0 && (
                    <circle
                      key={seg.status}
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="none"
                      stroke={seg.meta.color}
                      strokeWidth="12"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                    />
                  )
              )}
            </svg>
            <div className="absolute text-center">
              <span className="block text-2xl font-bold text-slate-900">
                {total}
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Total
              </span>
            </div>
          </div>

          {/* Breakdown Bars */}
          <div className="w-full flex-1 space-y-3.5">
            {segments.map((seg) => (
              <div key={seg.status} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${seg.meta.dotClass}`}
                    />
                    {seg.status}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    {seg.count} ({seg.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${seg.meta.barClass}`}
                    style={{ width: `${seg.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
