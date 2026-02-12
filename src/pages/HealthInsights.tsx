import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';
import type { HealthInsight } from '../types';

type InsightWithImage = HealthInsight & {
  src: string;
  alt: string;
};

const sampleInsights: InsightWithImage[] = [
  {
    id: '1',
    title: 'Vitamin D Level',
    riskLevel: 'Medium',
    explanation:
      'Your vitamin D is slightly below the optimal range. This is common and can be improved with diet and safe sun exposure.',
    whyItMatters:
      'Vitamin D supports bone health, immune function, and mood regulation.',
    category: 'Nutrition',
    src: '/images/nutrition.png',
    alt: 'nutrition',
  },
  {
    id: '2',
    title: 'Cholesterol Profile',
    riskLevel: 'Low',
    explanation:
      'Your total cholesterol, LDL, and HDL are within healthy ranges.',
    whyItMatters:
      'Balanced cholesterol supports cardiovascular health and reduces risk of heart disease.',
    category: 'Heart Health',
    src: '/images/heart.png',
    alt: 'heart',
  },
  {
    id: '3',
    title: 'Blood Sugar (Glucose)',
    riskLevel: 'Low',
    explanation:
      'Your fasting glucose is in the normal range, suggesting good metabolic health.',
    whyItMatters:
      'Stable blood sugar helps maintain energy levels and supports long-term metabolic health.',
    category: 'Metabolism',
    src: '/images/metabolism.png',
    alt: 'metabolism',
  },
];

export function HealthInsights() {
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
        <div className="space-y-6">
          {sampleInsights.map((insight) => (
            <Card key={insight.id} className="border-l-4 border-l-primary-500">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600" >
                    {insight.category}
                  </span>
                  <img src={insight.src} alt={insight.alt} className="w-10 h-10 object-contain" />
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
                    {insight.explanation}
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50/80 p-4">
                  <p className="text-sm font-bold text-gray-800">Why it matters</p>
                  <p className="mt-1 text-base font-medium text-gray-700 leading-relaxed">
                    {insight.whyItMatters}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
