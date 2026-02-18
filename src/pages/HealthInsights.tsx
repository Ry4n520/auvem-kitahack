import { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';
import { getLatestReport, getReport, type Report } from '../lib/api';

import { useSearchParams } from 'react-router-dom';

export function HealthInsights() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('id');

  useEffect(() => {
    const fetcher = reportId ? () => getReport(reportId) : getLatestReport;

    fetcher()
      .then(setReport)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [reportId]);

  if (loading) return <div className="p-10 text-center">Loading insights...</div>;

  if (!report) {
    return (
      <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-xl">
        <h2 className="text-xl font-bold text-gray-700">No Insights Available</h2>
        <p className="text-gray-500 mt-2">Upload a report to generate insights.</p>
      </div>
    );
  }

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

  // Maps categories to images
  const getIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('heart') || cat.includes('cardio')) return '/images/heart.png';
    if (cat.includes('metabol') || cat.includes('sugar')) return '/images/metabolism.png';
    if (cat.includes('nutri') || cat.includes('vitamin')) return '/images/nutrition.png';
    if (cat.includes('immun') || cat.includes('white blood cell')) return '/images/immune.png';
    if (cat.includes('hormones') || cat.includes('estrogen')) return '/images/hormones.png';
    return '/images/cardiogram.png'; // Default
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Health Insights
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Personalized insights based on your blood test results. Each report explains what we found and why it matters.
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Your Report Summary
        </h2>
        {insights.length > 0 ? (
          <div className="space-y-6">
            {insights.map((insight, idx) => (
              <Card key={idx} className="border-l-4 border-l-primary-500">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600" >
                      {insight.category}
                    </span>
                    <img src={getIcon(insight.category)} alt={insight.category} className="w-10 h-10 object-contain mt-2" />
                    <h3 className="mt-1 font-serif text-xl font-bold text-gray-900">
                      {insight.title}
                    </h3>
                  </div>
                  <RiskBadge level={insight.riskLevel} />
                </div>
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="text-sm font-bold text-gray-800">What we found</p>
                    <p className="mt-1 text-base font-medium text-gray-700 leading-relaxed">
                      {renderBoldText(insight.explanation)}
                    </p>
                  </div>
                  {insight.whyItMatters && (
                    <div className="rounded-lg bg-gray-50/80 p-4">
                      <p className="text-sm font-bold text-gray-800">Why it matters</p>
                      <p className="mt-1 text-base font-medium text-gray-700 leading-relaxed">
                        {renderBoldText(insight.whyItMatters)}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-yellow-50 text-yellow-800 rounded-lg">
            No detailed insights were generated for this report.
          </div>
        )}
      </section>
    </div>
  );
}
