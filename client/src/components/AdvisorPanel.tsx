import React from 'react';
import type { AnalysisResponse } from '../data/markers';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Loader2, Stethoscope, Activity } from 'lucide-react';

interface AdvisorPanelProps {
    analysis: AnalysisResponse | null;
    loading: boolean;
    error: string | null;
    onAnalyze: () => void;
    hasData: boolean;
}

export const AdvisorPanel: React.FC<AdvisorPanelProps> = ({ analysis, loading, error, onAnalyze, hasData }) => {
    return (
        <aside className="h-full flex flex-col bg-slate-50 border-l border-slate-200">
            <div className="p-6 border-b border-slate-200 bg-white">
                <div className="flex items-center gap-2 text-blue-700 mb-1">
                    <Stethoscope className="w-6 h-6" />
                    <h2 className="text-lg font-bold">Clinical Advisor</h2>
                </div>
                <p className="text-sm text-slate-500">
                    AI-powered analysis of blood markers.
                </p>

                <button
                    onClick={onAnalyze}
                    disabled={loading || !hasData}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                    {loading ? 'Analyzing...' : 'Run Analysis'}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-sm">
                        {error}
                    </div>
                )}

                {!analysis && !loading && !error && (
                    <div className="text-center text-slate-400 mt-10">
                        <p>Add markers and click "Run Analysis" to get insights.</p>
                    </div>
                )}

                {analysis && (
                    <>
                        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center shadow-sm">
                            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <img src="/images/loading.png" alt="Success" className="w-16 h-16 object-contain opacity-60" />
                            </div>
                            <h3 className="text-emerald-800 font-bold text-lg mb-1">Analysis Complete!</h3>
                            <p className="text-emerald-700 text-sm mb-4">Your report has been saved directly to your dashboard.</p>
                            <a
                                href="http://localhost:5173/"
                                className="inline-flex items-center justify-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors w-full shadow-md hover:shadow-lg transform active:scale-95 duration-200"
                            >
                                View Full Dashboard →
                            </a>
                        </div>

                        <Card className="bg-blue-50 border-blue-100 shadow-none">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-blue-900 text-base">Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-blue-800 leading-relaxed">
                                {analysis.summary}
                            </CardContent>
                        </Card>

                        <div className="space-y-4">
                            <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">Detailed Findings</h3>
                            {analysis.results.map((result, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-medium text-slate-900">{result.name}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${result.status === 'Normal' ? 'bg-green-100 text-green-700' :
                                            result.status === 'High' || result.status === 'Critical' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {result.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 leading-snug">
                                        {result.analysis}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="p-4 border-t border-slate-200 text-xs text-slate-400 text-center bg-slate-50">
                DISCLAIMER: For educational purposes only. Not a substitute for professional medical advice.
            </div>
        </aside>
    );
};
