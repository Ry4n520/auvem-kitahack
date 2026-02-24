import React from 'react';
import type { SavedReport } from '../services/reports';
import { X, FileText } from 'lucide-react';

interface ReportHistoryProps {
    reports: SavedReport[];
    onSelectReport: (report: SavedReport) => void;
    onClose: () => void;
}

export const ReportHistory: React.FC<ReportHistoryProps> = ({ reports, onSelectReport, onClose }) => {
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/30 z-40 md:hidden"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Sidebar */}
            <aside
                className="fixed md:relative inset-y-0 left-0 w-80 bg-white border-r border-slate-200 shadow-xl z-50 flex flex-col"
                role="complementary"
                aria-label="Report history"
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
                    <h3 className="font-semibold text-slate-800">Report History</h3>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-slate-100 rounded-md transition-colors"
                        aria-label="Close history"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {reports.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
                            <p className="text-sm">No saved reports yet.</p>
                            <p className="text-xs mt-1">Reports are saved automatically after analysis.</p>
                        </div>
                    ) : (
                        reports.map((report) => (
                            <button
                                key={report.id}
                                onClick={() => onSelectReport(report)}
                                className="w-full text-left p-3 rounded-lg border border-slate-100 hover:bg-blue-50 hover:border-blue-200 transition-colors group"
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <FileText className="w-4 h-4 text-slate-400 group-hover:text-blue-500" />
                                    <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700">
                                        {report.markers.length} marker{report.markers.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400 ml-6">
                                    {formatDate(report.createdAt)}
                                </p>
                                <div className="flex flex-wrap gap-1 mt-2 ml-6">
                                    {report.markers.slice(0, 3).map((m) => (
                                        <span key={m.id} className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                                            {m.name}
                                        </span>
                                    ))}
                                    {report.markers.length > 3 && (
                                        <span className="text-xs text-slate-400">+{report.markers.length - 3} more</span>
                                    )}
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </aside>
        </>
    );
};
