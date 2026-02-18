import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { getReports, deleteReport } from '../lib/api';
import { Trash2, Eye, Download } from 'lucide-react';

export function ReportsVault() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getReports()
      .then(setReports)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    console.log("Delete clicked for", id);
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this report?")) return;
    try {
      await deleteReport(id);
      setReports(reports.filter(r => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete report");
    }
  };

  const handleDownload = (report: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date(report.timestamp).toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="p-10 text-center">Loading reports...</div>;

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
        {reports.length > 0 ? (
          <div className="space-y-4">
            {reports.map((report) => (
              <Card key={report.id} className="flex flex-col border-l-4 border-l-primary-500 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-2xl">
                    <img src="./images/report.png" alt="report" className="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-gray-900">
                      Blood Analysis Report
                    </h3>
                    <p className="mt-0.5 font-medium text-gray-500">
                      {new Date(report.timestamp).toLocaleDateString()} • {report.markerCount} markers
                    </p>
                    <p className="text-xs text-gray-400 mt-1 max-w-md truncate">
                      {report.summary}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 sm:mt-0">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg border-2 border-gray-200 px-3 py-2 font-bold text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/insights?id=${report.id}`);
                    }}
                    title="View Report"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg border-2 border-gray-200 px-3 py-2 font-bold text-gray-700 hover:bg-gray-50 hover:text-green-600 transition-colors"
                    onClick={(e) => handleDownload(report, e)}
                    title="Download JSON"
                  >
                    <Download className="w-4 h-4" />
                    Download JSON
                  </button>
                  {report.file_path && (
                    <a
                      href={`http://localhost:3000${report.file_path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-lg border-2 border-blue-100 px-3 py-2 font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Download Original File"
                    >
                      <Download className="w-4 h-4" />
                      Original File
                    </a>
                  )}
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg border-2 border-red-100 px-3 py-2 font-bold text-red-600 hover:bg-red-50 transition-colors"
                    onClick={(e) => handleDelete(report.id, e)}
                    title="Delete Report"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-xl">
            <h3 className="text-lg font-bold text-gray-700">No Reports Saved</h3>
            <p className="text-gray-500 mt-2">Upload a PDF or enter manual data in the Client App.</p>
          </div>
        )}
      </section>
    </div>
  );
}
