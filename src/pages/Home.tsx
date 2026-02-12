import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';

const summaryCards = [
  {
    id: 'heart',
    title: 'Heart Health',
    score: 82,
    riskLevel: 'Low' as const,
    icon: '/images/heart.png',
    description: 'Your cardiovascular markers are within healthy ranges.',
  },
  {
    id: 'nutrition',
    title: 'Nutrition',
    score: 75,
    riskLevel: 'Medium' as const,
    icon: '/images/nutrition.png',
    description: 'Consider optimizing vitamin D and B12 intake.',
  },
  {
    id: 'metabolism',
    title: 'Metabolism',
    score: 88,
    riskLevel: 'Low' as const,
    icon: '/images/metabolism.png',
    description: 'Metabolic markers suggest good metabolic health.',
  },
];

export function Home() {
  const overallScore = Math.round(
    summaryCards.reduce((acc, c) => acc + c.score, 0) / summaryCards.length
  );

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Health Overview
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Your personalized health summary based on your latest reports
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Overall Health Score
        </h2>
        <Card className="border-l-4 border-l-primary-500 bg-gradient-to-br from-primary-50 to-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-700">
                Based on your latest blood test analysis
              </p>
              <p className="mt-2 font-serif text-5xl font-bold text-gray-900">{overallScore}</p>
              <p className="mt-2 text-base font-medium text-gray-600">
                Categories: Heart, Nutrition, Metabolism
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Last report: Feb 5, 2025
              </p>
            </div>
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary-100 text-5xl">
              <img src="/images/checked.png" alt="checked" className="w-10 h-10 object-contain"/>
            </div>
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Category Summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaryCards.map((card) => (
            <Card key={card.id} className="border-l-4 border-l-primary-500 transition-shadow">
              <div className="flex items-start justify-between">
              <img
                src={card.icon}
                alt={card.title}
                className="h-10 w-10 object-contain"
              />
                <RiskBadge level={card.riskLevel} />
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-gray-900">
                {card.title}
              </h3>
              <p className="mt-2 font-serif text-4xl font-bold text-gray-900">
                {card.score}
              </p>
              <p className="mt-2 text-base font-medium text-gray-600">
                {card.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
