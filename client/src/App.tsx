import { useState } from 'react';
import type { BloodMarker, AnalysisResponse } from './data/markers';
import type { UploadResponse } from './services/api';
import { analyzeBloodWork } from './services/api';
import { InputSection } from './components/InputSection';
import { MarkerCard } from './components/MarkerCard';
import { AdvisorPanel } from './components/AdvisorPanel';
import { Activity } from 'lucide-react';
import './index.css';

function App() {
  const [markers, setMarkers] = useState<BloodMarker[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddMarker = (marker: BloodMarker) => {
    setMarkers(prev => [...prev, marker]);
    // Clear previous analysis if data changes (optional, or keep it stale?)
    // Better to encourage re-analysis
    if (analysis) {
      // setAnalysis(null); 
    }
  };



  const handleAnalyzeComplete = (response: UploadResponse) => {
    try {
      // Validate response structure
      if (!response || !response.extracted_markers || !response.analysis) {
        setError('Invalid response from server');
        return;
      }

      setMarkers(response.extracted_markers);
      setAnalysis(response.analysis);
      setError(null); // Clear any previous errors
    } catch (err: any) {
      console.error('Error processing upload response:', err);
      setError(err?.message || 'Failed to process upload response');
    }
  };

  const handleAnalyze = async () => {
    if (markers.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const result = await analyzeBloodWork(markers);
      setAnalysis(result);
    } catch (err: any) {
      setError("Failed to analyze data. Ensure backend is running.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to find status for a marker from analysis result
  const getStatusForMarker = (name: string) => {
    if (!analysis) return undefined;
    const res = analysis.results.find(r => r.name.toLowerCase() === name.toLowerCase());
    return res?.status;
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans text-slate-900">

      {/* Main Dashboard Area */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <header className="mb-8">
          <a
            href="http://localhost:5176/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-white shadow-sm border border-slate-200 hover:bg-slate-50 hover:shadow transition-all mb-6 group gap-2 font-medium text-slate-700 hover:text-blue-600"
            title="Go to Home Dashboard"
          >
            <img
              src="/images/house.png"
              alt="Home"
              className="w-5 h-5 object-contain opacity-70 group-hover:opacity-100 transition-opacity"
            />
            <span className="text-xl"></span> Back to Dashboard
          </a>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-200">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Blood Lab Analyzer</h1>
          </div>
          <p className="text-slate-500 max-w-2xl">
            Upload your blood test report or manually enter values to get an instant AI-powered health analysis using Gemini 2.5 Flash.
          </p>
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

      {/* Side Panel Advisor - Fixed width on desktop */}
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
}

export default App;
