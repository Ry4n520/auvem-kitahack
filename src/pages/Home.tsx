import { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';
import { getLatestReport, type Report } from '../lib/api';

const categoryIcons: Record<string, string> = {
  'Nutrition': '/images/nutrition.png',
  'Heart Health': '/images/heart.png',
  'Metabolism': '/images/metabolism.png',
  'Immunity': '/images/immune.png',
  'Hormones': '/images/dna.png',
  'Other': '/images/cardiogram.png'
};

export function Home() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLatestReport()
      .then(setReport)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-10 text-center">Loading health data...</div>;

  if (!report) {
    return (
      <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-xl">
        <h2 className="text-xl font-bold text-gray-700">No Health Reports Found</h2>
        <p className="text-gray-500 mt-2">Upload a blood test report or enter data in the Client App to see analysis here.</p>
        <a
          href="http://localhost"
          className="mt-4 inline-block bg-primary-600 text-white px-4 py-2 rounded-lg font-bold"
        >
          Go to Upload
        </a>
      </div>
    );
  }

  // Calculate score based on markers status (Mock logic since we don't have a real score model yet)
  const markers = report.analysis.results;
  const normalCount = markers.filter(m => m.status === 'Normal').length;
  // Use AI score if available, otherwise fallback to simple calc
  const overallScore = (report.analysis as any).score || Math.round((normalCount / markers.length) * 100) || 0;

  const insights = report.analysis.detailedInsights || [];

  // Helper to render **bold** markdown as <strong> elements
  const renderBoldText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-gray-900">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const getIcon = (category: string) => {
    return categoryIcons[category] || '/images/cardiogram.png';
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <div className="flex items-center">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
            VitaSense
          </h1>
          <img src="./images/logo.png" alt="Logo" className="w-24 h-24 object-contain" />
        </div>

        <p className="mt-2 text-base font-medium text-gray-600">
          Your personalized health summary based on your latest report
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Overall Health Score
        </h2>
        <Card className="border-l-4 border-l-primary-500 bg-linear-to-br from-primary-50 to-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-700">
                Based on analysis from {new Date(report.timestamp).toLocaleDateString()}
              </p>
              <p className="mt-2 font-serif text-5xl font-bold text-gray-900">{overallScore}</p>
              <p className="mt-2 text-base font-medium text-gray-600">
                {markers.length} biomarkers analyzed
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Summary: {renderBoldText(report.analysis.summary.substring(0, 150))}
              </p>
            </div>
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary-100 text-5xl">
              <img src="/images/checked.png" alt="checked" className="w-10 h-10 object-contain" />
            </div>
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Key Insights
        </h2>
        {insights.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {insights.slice(0, 3).map((insight: any, idx: number) => (
              <Card key={idx} className="border-l-4 border-l-primary-500 transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center">
                      <img
                        src={getIcon(insight.category)}
                        alt={insight.category}
                        className="w-5 h-5 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/checklist.png';
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600">
                      {insight.category}
                    </span>
                  </div>
                  <RiskBadge level={insight.riskLevel} />
                </div>
                <h3 className="mt-4 font-serif text-xl font-bold text-gray-900">
                  {insight.title}
                </h3>
                <p className="mt-2 text-base font-medium text-gray-600 line-clamp-3">
                  {insight.simplifiedExplanation || insight.explanation}
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Fallback to show markers if no detailed insights */}
            {markers.slice(0, 3).map((marker, idx) => (
              <Card key={idx} className="border-l-4 border-l-gray-300">
                <div className="flex justify-between">
                  <h3 className="font-bold text-gray-900">{marker.name}</h3>
                  <span className="text-sm font-medium">{marker.status}</span>
                </div>
                <p className="mt-2 text-gray-600 line-clamp-3">{marker.analysis}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
