import { useEffect, useState, useMemo } from 'react';
import { Card } from '../components/Card';
import { getReports } from '../lib/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';

type TrendDirection = 'improving' | 'worsening' | 'stable';

interface TrackedMarker {
  id: string;
  name: string;
  unit: string;
  reports: { date: string; value: number; referenceRange?: string }[];
  trend: TrendDirection;
  referenceHigh?: number;
  referenceLow?: number;
}

function TrendBadge({ trend }: { trend: TrendDirection }) {
  const config = {
    improving: { label: 'Improving ↑', className: 'bg-emerald-100 text-emerald-800 font-bold' },
    worsening: { label: 'Worsening ↓', className: 'bg-amber-100 text-amber-800 font-bold' },
    stable: { label: 'Stable →', className: 'bg-gray-100 text-gray-700 font-bold' },
  } as const;
  const { label, className } = config[trend];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs ${className}`}>
      {label}
    </span>
  );
}

const chartColors = {
  improving: '#16a34a',
  worsening: '#d97706',
  stable: '#0284c7',
  report: '#6366f1',
};

export function Tracking() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReports()
      .then((data) => {
        // Sort reports by date ascending for charts
        const sorted = data.sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setReports(sorted);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const trackedMarkers = useMemo(() => {
    if (!reports.length) return [] as TrackedMarker[];

    const markerMap = new Map<string, TrackedMarker>();

    reports.forEach((report) => {
      const date = new Date(report.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const sourceMarkers = report.extracted_markers || report.analysis?.results || [];

      sourceMarkers.forEach((m: any) => {
        const name = m.name?.trim();
        if (!name) return;

        let val = m.value;
        if (typeof val === 'string') {
          const parsed = parseFloat(val.replace(/[^0-9.]/g, ''));
          if (!isNaN(parsed)) val = parsed;
        }
        if (val === undefined || val === null) return;

        if (!markerMap.has(name.toLowerCase())) {
          markerMap.set(name.toLowerCase(), {
            id: name,
            name,
            unit: m.unit || '',
            reports: [],
            trend: 'stable',
          });
        }

        const entry = markerMap.get(name.toLowerCase())!;
        entry.reports.push({ date, value: Number(val), referenceRange: m.range ? `${m.range.min}-${m.range.max}` : undefined });
        if (!entry.unit && m.unit) entry.unit = m.unit;
      });
    });

    return Array.from(markerMap.values()).map((marker) => {
      if (marker.reports.length >= 2) {
        const first = marker.reports[0].value;
        const last = marker.reports[marker.reports.length - 1].value;
        if (last > first) marker.trend = 'worsening';
        else if (last < first) marker.trend = 'improving';
        else marker.trend = 'stable';
        const diff = first !== 0 ? (last - first) / first : 0;
        if (Math.abs(diff) < 0.05) marker.trend = 'stable';
      }
      return marker;
    });
  }, [reports]);

  // Example combined dataset for demo visualization when there are no reports
  const exampleCombinedData = [
    { date: 'Report 1', WBC: 8500, RBC: 5.1, Glucose: 40, Lactose: 10 },
    { date: 'Report 2', WBC: 7800, RBC: 4.9, Glucose: 30, Lactose: 8 },
    { date: 'Report 3', WBC: 9200, RBC: 5.3, Glucose: 67, Lactose: 12 },
  ];

  const focusMarkers = ['WBC', 'RBC', 'Glucose', 'Lactose'];

  const NORMAL_RANGES: Record<string, { min: number; max: number }> = {
    WBC: { min: 4500, max: 11000 },
    RBC: { min: 4.5, max: 5.9 },
    Glucose: { min: 70, max: 99 },
    Lactose: { min: 0, max: 15 },
  };

  if (loading) return <div className="p-10 text-center">Loading tracking data...</div>;

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">Report Tracking</h1>
        <p className="mt-2 text-base font-medium text-gray-600">Track key markers across your reports. Graphs show trends over time.</p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">Tracked Markers</h2>

        <div className="space-y-8">
          {focusMarkers.map((focusName) => {
            // find tracked marker by name (case-insensitive)
            const tracked = trackedMarkers.find((m) => m.name.toLowerCase() === focusName.toLowerCase());

            const series = tracked
              ? tracked.reports
              : exampleCombinedData.map((d) => ({ date: d.date, value: (d as any)[focusName] }));

            const unit = tracked?.unit || (focusName === 'WBC' ? '/µL' : focusName === 'RBC' ? 'M/µL' : focusName === 'Glucose' ? 'mg/dL' : 'units');

            // derive normal range: prefer marker's referenceRange if available, otherwise use defaults
            let range = NORMAL_RANGES[focusName];
            if (tracked && tracked.reports.length > 0 && tracked.reports[0].referenceRange) {
              const parts = tracked.reports[0].referenceRange.split('-').map((p) => parseFloat(p));
              if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
                range = { min: parts[0], max: parts[1] };
              }
            }

            const avgNormal = range ? (range.min + range.max) / 2 : undefined;

            const trend: TrendDirection = series && series.length >= 2
              ? (series[series.length - 1].value > series[0].value ? 'worsening' : series[series.length - 1].value < series[0].value ? 'improving' : 'stable')
              : 'stable';

            return (
              <Card key={focusName} className="border-l-4 border-l-primary-500">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-gray-900">{focusName}</h3>
                    <p className="mt-0.5 text-sm font-medium text-gray-500">{unit} • {series.length} point{series.length !== 1 ? 's' : ''}</p>
                  </div>
                  <TrendBadge trend={trend} />
                </div>

                <div className="mt-6">
                  <div className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white" style={{ height: 240 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={series} margin={{ top: 12, right: 16, left: 8, bottom: 12 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          {range && (
                            <ReferenceArea y1={range.min} y2={range.max} strokeOpacity={0} fill="#16a34a" fillOpacity={0.06} />
                          )}
                          {typeof avgNormal === 'number' && (
                            <ReferenceLine y={avgNormal} stroke="#16a34a" strokeWidth={2} strokeDasharray="4 2" />
                          )}
                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                        <Tooltip formatter={(value: number) => [`${value} ${unit}`, 'Value']} />
                        <Line type="monotone" dataKey="value" stroke={chartColors.report} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {series.map((r, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2">
                        <span className="text-sm font-medium text-gray-700">{r.date}</span>
                        <span className="font-semibold text-gray-900">{r.value} {unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}

          {trackedMarkers.length === 0 && (
            <div>
              <h3 className="text-lg font-bold text-gray-700 mt-4 mb-4">Combined Example</h3>
              <Card className="border-l-4 border-l-primary-500">
                <div style={{ height: 300 }} className="w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={exampleCombinedData} margin={{ top: 16, right: 24, left: 8, bottom: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="WBC" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="RBC" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Glucose" stroke="#d97706" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Lactose" stroke="#0284c7" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
