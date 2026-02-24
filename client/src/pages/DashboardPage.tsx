import React, { useState, useEffect } from 'react';
import type { BloodMarker, AnalysisResponse } from '../data/markers';
import type { UploadResponse } from '../services/api';
import { analyzeBloodWork } from '../services/api';
import { saveReport, loadReports, type SavedReport } from '../services/reports';
import { useAuth } from '../contexts/AuthContext';
import { InputSection } from '../components/InputSection';
import { MarkerCard } from '../components/MarkerCard';
import { AdvisorPanel } from '../components/AdvisorPanel';
import { ReportHistory } from '../components/ReportHistory';
import { Activity, LogOut, History } from 'lucide-react';

export const DashboardPage: React.FC = () => {
    const { user, logout } = useAuth();
    const [markers, setMarkers] = useState<BloodMarker[]>([]);
    const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
    const [showHistory, setShowHistory] = useState(false);

    // Load saved reports on mount
    useEffect(() => {
        if (user) {
            loadReports(user.uid).then(setSavedReports).catch(console.error);
        }
    }, [user]);

    const handleAddMarker = (marker: BloodMarker) => {
        setMarkers(prev => [...prev, marker]);
    };

    const handleAnalyzeComplete = async (response: UploadResponse) => {
        setMarkers(response.extracted_markers);
        setAnalysis(response.analysis);

        // Auto-save report
        if (user) {
            try {
                await saveReport(user.uid, response.extracted_markers, response.analysis);
                const updated = await loadReports(user.uid);
                setSavedReports(updated);
            } catch (err) {
                console.error('Failed to save report:', err);
            }
        }
    };

    const handleAnalyze = async () => {
        if (markers.length === 0) return;

        setLoading(true);
        setError(null);

        try {
            const result = await analyzeBloodWork(markers);
            setAnalysis(result);

            // Auto-save report
            if (user) {
                await saveReport(user.uid, markers, result);
                const updated = await loadReports(user.uid);
                setSavedReports(updated);
            }
        } catch (err: any) {
            setError('Failed to analyze data. Ensure backend is running.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadReport = (report: SavedReport) => {
        setMarkers(report.markers);
        setAnalysis(report.analysis);
        setShowHistory(false);
    };

    const getStatusForMarker = (name: string) => {
        if (!analysis) return undefined;
        const res = analysis.results.find(r => r.name.toLowerCase() === name.toLowerCase());
        return res?.status;
    };

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans text-slate-900">
            {/* Report History Sidebar (Mobile: overlay, Desktop: slide-out) */}
            {showHistory && (
                <ReportHistory
                    reports={savedReports}
                    onSelectReport={handleLoadReport}
                    onClose={() => setShowHistory(false)}
                />
            )}

            {/* Main Dashboard Area */}
            <main className="flex-1 p-6 md:p-8 overflow-y-auto">
                <header className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-200">
                                <Activity className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Blood Lab Analyzer</h1>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowHistory(!showHistory)}
                                className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600 px-3 py-2 rounded-lg hover:bg-white transition-colors"
                                aria-label="View report history"
                            >
                                <History className="w-4 h-4" />
                                <span className="hidden sm:inline">History</span>
                            </button>
                            <button
                                onClick={logout}
                                className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-white transition-colors"
                                aria-label="Sign out"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Sign Out</span>
                            </button>
                        </div>
                    </div>
                    <p className="text-slate-500 max-w-2xl">
                        Upload your blood test report or manually enter values to get an instant AI-powered health analysis.
                    </p>
                    {user && (
                        <p className="text-xs text-slate-400 mt-1">
                            Signed in as {user.email}
                        </p>
                    )}
                </header>

                <InputSection
                    onAddMarker={handleAddMarker}
                    onAnalyzeComplete={handleAnalyzeComplete}
                />

                <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-slate-800">Your Markers</h2>
                        <span className="text-sm font-medium text-slate-500 bg-white px-3 py-1 rounded-full border shadow-sm">
                            Count: {markers.length}
                        </span>
                    </div>

                    {markers.length === 0 ? (
                        <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 text-slate-400">
                            No markers added yet. Start by typing above or uploading a file.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {markers.map((marker) => (
                                <MarkerCard
                                    key={marker.id}
                                    marker={marker}
                                    analysisStatus={getStatusForMarker(marker.name)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Side Panel Advisor */}
            <div className="w-full md:w-[400px] bg-white border-l h-auto md:h-screen md:sticky md:top-0 shadow-xl z-10 shrink-0">
                <AdvisorPanel
                    analysis={analysis}
                    loading={loading}
                    error={error}
                    onAnalyze={handleAnalyze}
                    hasData={markers.length > 0}
                />
            </div>
        </div>
    );
};
