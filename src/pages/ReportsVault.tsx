import { Card } from '../components/Card';

const sampleReports = [
  {
    id: '1',
    date: 'Feb 5, 2025',
    type: 'Complete Blood Panel',
    verified: true,
  },
  {
    id: '2',
    date: 'Jan 12, 2025',
    type: 'Lipid Profile',
    verified: false,
  },
];

export function ReportsVault() {
  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Reports Vault
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Your past reports are stored securely. You own your data and control access.
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Your Reports
        </h2>
        <div className="space-y-4">
          {sampleReports.map((report) => (
            <Card key={report.id} className="flex flex-col border-l-4 border-l-primary-500 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-2xl">
                  <img src="./images/report.png" alt="report" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-gray-900">
                    {report.type}
                  </h3>
                  <p className="mt-0.5 font-medium text-gray-500">{report.date}</p>
                  {report.verified && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      ✓ Verified
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-4 flex gap-2 sm:mt-0">
                <button
                  type="button"
                  className="rounded-lg border-2 border-gray-200 px-4 py-2 font-bold text-gray-700 hover:bg-gray-50"
                >
                  View
                </button>
                <button
                  type="button"
                  className="rounded-lg border-2 border-gray-200 px-4 py-2 font-bold text-gray-700 hover:bg-gray-50"
                >
                  Download
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
