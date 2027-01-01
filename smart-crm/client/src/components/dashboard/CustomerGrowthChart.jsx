import Card from '../common/Card';

export default function CustomerGrowthChart({ monthlyGrowth = [] }) {
  const maxCumulative = Math.max(
    1,
    ...monthlyGrowth.map((item) => Math.max(item.cumulative, item.count))
  );

  const chartWidth = 480;
  const chartHeight = 190;
  const paddingX = 32;
  const paddingTop = 20;
  const paddingBottom = 32;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingTop - paddingBottom;

  const stepX =
    monthlyGrowth.length > 1 ? usableWidth / (monthlyGrowth.length - 1) : 0;

  const points = monthlyGrowth.map((item, idx) => {
    const x =
      monthlyGrowth.length === 1
        ? chartWidth / 2
        : paddingX + idx * stepX;
    const yCumulative =
      paddingTop +
      usableHeight -
      (item.cumulative / maxCumulative) * usableHeight;
    const barHeight = (item.count / maxCumulative) * usableHeight;
    const yBar = paddingTop + usableHeight - barHeight;

    return {
      ...item,
      x,
      yCumulative,
      yBar,
      barHeight,
    };
  });

  const polylinePoints = points
    .map((p) => `${p.x.toFixed(1)},${p.yCumulative.toFixed(1)}`)
    .join(' ');

  const totalNewLast6Months = monthlyGrowth.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <Card className="h-full">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            New Customers & Growth Overview
          </h2>
          <p className="text-xs text-slate-500">
            Last 6 months: {totalNewLast6Months} new customer
            {totalNewLast6Months === 1 ? '' : 's'} added
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-indigo-200" />
            New / Month
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            Total Growth
          </span>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
          No growth data available yet.
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-52 w-full min-w-[320px]"
            role="img"
            aria-label={`Monthly customer growth chart: ${points
              .map((p) => `${p.label}: ${p.count} new, ${p.cumulative} total`)
              .join('; ')}`}
          >
            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = paddingTop + usableHeight * (1 - ratio);
              const tick = Math.round(maxCumulative * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1={paddingX - 8}
                    y1={y}
                    x2={chartWidth - paddingX + 8}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={paddingX - 14}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Monthly new customer bars */}
            {points.map((p) => (
              <g key={p.month}>
                <rect
                  x={p.x - 13}
                  y={p.yBar}
                  width="26"
                  height={Math.max(p.barHeight, p.count > 0 ? 4 : 0)}
                  rx="4"
                  fill="#c7d2fe"
                >
                  <title>{`${p.label}: ${p.count} new, ${p.cumulative} total`}</title>
                </rect>
                <text
                  x={p.x}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px]"
                >
                  {p.label}
                </text>
              </g>
            ))}

            {/* Cumulative growth trend line */}
            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}

            {/* Trend points */}
            {points.map((p) => (
              <circle
                key={`dot-${p.month}`}
                cx={p.x}
                cy={p.yCumulative}
                r="4"
                fill="#4f46e5"
                stroke="#ffffff"
                strokeWidth="2"
              >
                <title>{`${p.label}: ${p.count} new, ${p.cumulative} total`}</title>
              </circle>
            ))}
          </svg>
        </div>
      )}
    </Card>
  );
}
