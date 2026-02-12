import { useState } from 'react';
import { Card } from '../components/Card';

type TabId = 'diet' | 'exercise' | 'sleep' | 'lifestyle';

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'diet', label: 'Diet', icon: './images/diet.png' },
  { id: 'exercise', label: 'Exercise', icon: './images/exercise.png' },
  { id: 'sleep', label: 'Sleep', icon: './images/sleep.png' },
  { id: 'lifestyle', label: 'Lifestyle', icon: './images/time-management.png' },
];

interface SuggestedMeal {
  name: string;
  description: string;
  imageUrl: string;
  youtubeVideoId: string;
  benefits: string;
}

const suggestedMeals: SuggestedMeal[] = [
  {
    name: 'Baked Salmon with Vegetables',
    description: 'Omega-3 rich salmon with roasted broccoli and sweet potato. High in Vitamin D and heart-healthy fats.',
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600',
    youtubeVideoId: 'dNFrnedpnWo',
    benefits: 'Vitamin D, Omega-3, protein',
  },
  {
    name: 'Hearty Oatmeal with Berries & Nuts',
    description: 'Steel-cut oats topped with mixed berries, walnuts, and a drizzle of honey. Fiber-packed and blood-sugar friendly.',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
    youtubeVideoId: 'vORxS-o6_Kk',
    benefits: 'Fiber, vitamins, heart health',
  },
  {
    name: 'Mediterranean Chickpea Bowl',
    description: 'Chickpeas, quinoa, olives, cucumber, and feta over greens. Full of fiber, protein, and healthy fats.',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
    youtubeVideoId: '8b-5s2tY1Wo',
    benefits: 'Fiber, plant protein, antioxidants',
  },
];

const recommendations: Record<
  TabId,
  { title: string; description: string; steps: string[] }[]
> = {
  diet: [
    {
      title: 'Increase Vitamin D intake',
      description:
        'Based on your levels, consider adding vitamin D-rich foods or a supplement (consult your doctor).',
      steps: [
        'Eat fatty fish 2–3 times per week (salmon, mackerel)',
        'Include fortified dairy or plant milk',
        'Consider 10–15 minutes of midday sun exposure when safe',
      ],
    },
    {
      title: 'Fiber and heart health',
      description:
        'Aim for 25–30g of fiber daily to support cholesterol and digestion.',
      steps: [
        'Add oats, legumes, and whole grains to meals',
        'Snack on nuts, seeds, and vegetables',
        'Include fruits with skin when possible',
      ],
    },
  ],
  exercise: [
    {
      title: 'Moderate aerobic activity',
      description: '150 minutes per week of moderate activity supports heart health and metabolism.',
      steps: [
        'Walk briskly 30 minutes most days',
        'Try swimming or cycling 2–3 times per week',
        'Include light strength training twice per week',
      ],
    },
  ],
  sleep: [
    {
      title: 'Sleep hygiene',
      description: '7–8 hours of quality sleep supports recovery and metabolic health.',
      steps: [
        'Keep a consistent sleep schedule',
        'Limit screens 1 hour before bed',
        'Keep your bedroom cool and dark',
      ],
    },
  ],
  lifestyle: [
    {
      title: 'Stress management',
      description: 'Chronic stress can affect blood markers. Small daily habits help.',
      steps: [
        'Practice 5–10 minutes of deep breathing or meditation',
        'Stay connected with friends and family',
        'Consider time outdoors when possible',
      ],
    },
  ],
};

export function DietLifestyle() {
  const [activeTab, setActiveTab] = useState<TabId>('diet');

  return (
    <div className="space-y-10">
      <div className="border-b border-gray-200 pb-8">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900">
          Diet & Lifestyle
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          Actionable recommendations based on your blood values. These are general wellness tips—always consult your doctor for medical advice.
        </p>
      </div>

      <section>
        <h2 className="mb-6 font-serif text-xl font-bold text-gray-900">
          Recommendations by Category
        </h2>
        <div className="flex gap-1 overflow-x-auto rounded-xl border-2 border-gray-200 bg-white p-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <img src={tab.icon} alt={tab.label} className="w-5 h-5 object-contain" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'diet' && (
          <div className="mt-8">
            <h3 className="mb-6 font-serif text-xl font-bold text-gray-900">
              Suggested Meals
            </h3>
            <div className="space-y-8">
              {suggestedMeals.map((meal, idx) => (
                <Card key={idx} className="overflow-hidden border-l-4 border-l-accent-500">
                  <div className="flex flex-col gap-6 lg:flex-row">
                    <div className="shrink-0 lg:w-80">
                      <img
                        src={meal.imageUrl}
                        alt={meal.name}
                        className="h-48 w-full object-cover lg:h-56"
                      />
                    </div>
                    <div className="flex-1 p-2 lg:p-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
                        {meal.benefits}
                      </span>
                      <h4 className="mt-1 font-serif text-xl font-bold text-gray-900">
                        {meal.name}
                      </h4>
                      <p className="mt-2 font-medium text-gray-700">
                        {meal.description}
                      </p>
                      <div className="mt-6">
                        <p className="mb-2 text-sm font-bold text-gray-800">
                          How to cook — Video tutorial
                        </p>
                        <div className="aspect-video w-full max-w-lg overflow-hidden rounded-lg">
                          <iframe
                            src={`https://www.youtube.com/embed/${meal.youtubeVideoId}`}
                            title={`How to make ${meal.name}`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="h-full w-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {recommendations[activeTab].map((rec, i) => (
            <Card key={i} className="border-l-4 border-l-accent-500">
              <h3 className="font-serif text-xl font-bold text-gray-900">
                {rec.title}
              </h3>
              <p className="mt-3 text-base font-medium text-gray-700 leading-relaxed">
                {rec.description}
              </p>
              <ul className="mt-5 space-y-3">
                {rec.steps.map((step, j) => (
                  <li
                    key={j}
                    className="flex items-start gap-3 text-base font-medium text-gray-800"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-500" />
                    {step}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
