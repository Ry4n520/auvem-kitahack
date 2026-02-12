import { Card } from '../components/Card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

type Trend = 'improving' | 'worsening' | 'stable';

interface TrackedMarker {
  id: string;
  name: string;
  unit: string;
  reports: { date: string; value: number; referenceRange?: string }[];
  trend: Trend;
  referenceHigh?: number;
  referenceLow?: number;
}

const sampleTracked: TrackedMarker[] = [
  {
    id: 'vitamin-d',
    name: 'Vitamin D',
    unit: 'ng/mL',
    trend: 'improving',
    referenceHigh: 100,
    referenceLow: 30,
    reports: [
      { date: 'Nov 5', value: 16, referenceRange: '30-100' },
      { date: 'Dec 10', value: 18, referenceRange: '30-100' },
      { date: 'Jan 12', value: 20, referenceRange: '30-100' },
      { date: 'Feb 5', value: 24, referenceRange: '30-100' },
    ],
  },
  {
    id: 'ldl',
    name: 'LDL Cholesterol',
    unit: 'mg/dL',
    trend: 'stable',
    referenceHigh: 100,
    reports: [
      { date: 'Nov 5', value: 102, referenceRange: '<100' },
      { date: 'Dec 10', value: 98, referenceRange: '<100' },
      { date: 'Jan 12', value: 95, referenceRange: '<100' },
      { date: 'Feb 5', value: 98, referenceRange: '<100' },
    ],
  },
  {
    id: 'glucose',
    name: 'Fasting Glucose',
    unit: 'mg/dL',
    trend: 'worsening',
    referenceHigh: 100,
    referenceLow: 70,
    reports: [
      { date: 'Nov 5', value: 92, referenceRange: '70-100' },
      { date: 'Dec 10', value: 88, referenceRange: '70-100' },
      { date: 'Jan 12', value: 95, referenceRange: '70-100' },
      { date: 'Feb 5', value: 102, referenceRange: '70-100' },
    ],
  },
];

function TrendBadge({ trend }: { trend: Trend }) {
  const config = {
    improving: { label: 'Improving ↑', className: 'bg-emerald-100 text-emerald-800 font-bold' },
    worsening: { label: 'Worsening ↓', className: 'bg-amber-100 text-amber-800 font-bold' },
    stable: { label: 'Stable →', className: 'bg-gray-100 text-gray-700 font-bold' },
  };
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
};

export function Tracking() {
  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Report Tracking
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Track key markers across your reports. Graphs show trends over time.
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Tracked Markers
        </h2>
        <div className="space-y-8">
          {sampleTracked.map((marker) => (
            <Card key={marker.id} className="border-l-4 border-l-primary-500">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-serif text-xl font-bold text-gray-900">
                    {marker.name}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-gray-500">
                    {marker.unit} • {marker.reports.length} report{marker.reports.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <TrendBadge trend={marker.trend} />
              </div>
              <div className="mt-6">
                <p className="mb-4 text-sm font-bold text-gray-800">Values over time</p>
                <div
                  className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white"
                  style={{ height: 288 }}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={marker.reports}
                      margin={{ top: 16, right: 16, left: 8, bottom: 16 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        tickLine={false}
                        axisLine={false}
                        domain={['auto', 'auto']}
                        width={36}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb',
                          fontWeight: 600,
                        }}
                        formatter={(value: number) => [`${value} ${marker.unit}`, 'Value']}
                        labelStyle={{ fontWeight: 700 }}
                      />
                      {marker.referenceLow != null && (
                        <ReferenceLine
                          y={marker.referenceLow}
                          stroke="#94a3b8"
                          strokeDasharray="4 4"
                          strokeOpacity={0.7}
                        />
                      )}
                      {marker.referenceHigh != null && (
                        <ReferenceLine
                          y={marker.referenceHigh}
                          stroke="#94a3b8"
                          strokeDasharray="4 4"
                          strokeOpacity={0.7}
                        />
                      )}
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={chartColors[marker.trend]}
                        strokeWidth={2.5}
                        dot={{ fill: chartColors[marker.trend], r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {marker.reports[0]?.referenceRange && (
                  <p className="mt-2 text-xs font-medium text-gray-500">
                    Reference range: {marker.reports[0].referenceRange} {marker.unit}
                  </p>
                )}
                <div className="mt-4 space-y-2">
                  {marker.reports.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2"
                    >
                      <span className="text-sm font-medium text-gray-700">{r.date}</span>
                      <span className="font-semibold text-gray-900">
                        {r.value} {marker.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
