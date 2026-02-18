import { useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { getLatestReport, type Report } from '../lib/api';

type TabId = 'diet' | 'exercise' | 'sleep' | 'lifestyle';

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'diet', label: 'Diet', icon: './images/diet.png' },
  { id: 'exercise', label: 'Exercise', icon: './images/exercise.png' },
  { id: 'sleep', label: 'Sleep', icon: './images/sleep.png' },
  { id: 'lifestyle', label: 'Lifestyle', icon: './images/time-management.png' },
];

const getMealImage = (mealName: string): string => {
  const name = mealName.toLowerCase();

  // Map meal keywords to their corresponding images
  if (name.includes('salmon')) return './images/meals/salmon_rice_bowl.jpg';
  if (name.includes('chicken')) return './images/meals/grilled_chicken_salad.jpg';
  if (name.includes('oatmeal') || name.includes('berries') || name.includes('berry')) return './images/meals/oatmeal_berries.jpg';
  if (name.includes('quinoa') || name.includes('stir-fry') || name.includes('bell pepper')) return './images/meals/quinoa_vege.jpg';
  if (name.includes('yogurt') || name.includes('parfait')) return './images/meals/greek_yogurt.jpg';
  if (name.includes('shrimp') || name.includes('spinach') || name.includes('omelet')) return './images/meals/shrimp.jpg';
  if (name.includes('avocado') || name.includes('toast')) return './images/meals/avocado.jpg';
  if (name.includes('chickpea') || name.includes('chili') || name.includes('stew')) return './images/meals/chickenpea.jpg';
  if (name.includes('tuna') || name.includes('lettuce wrap')) return './images/meals/tuna.jpg';
  if (name.includes('turkey') || name.includes('cauliflower')) return './images/meals/cauliflower.jpg';
  if (name.includes('sweet potato') || name.includes('beans')) return './images/meals/sweet_potato.jpg';
  if (name.includes('tofu') || name.includes('black bean')) return './images/meals/tofu.jpg';
  if (name.includes('lentil') || name.includes('soup')) return './images/meals/stew.jpg';
  if (name.includes('egg') || name.includes('brown rice')) return './images/meals/brown_rice.jpg';

  // Default fallback
  return "Not Available";
};

export function DietLifestyle() {
  const [activeTab, setActiveTab] = useState<TabId>('diet');
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLatestReport()
      .then(setReport)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-10 text-center">Loading recommendations...</div>;

  if (!report || !report.analysis.dietLifestyle) {
    // Fallback or empty state if no data
    return (
      <div className="p-10 text-center border-2 border-dashed border-gray-300 rounded-xl">
        <h2 className="text-xl font-bold text-gray-700">No Lifestyle Data Available</h2>
        <p className="text-gray-500 mt-2">Upload a report to generate personalized diet and lifestyle plans.</p>
      </div>
    );
  }

  const { diet, exercise, sleep, lifestyle } = report.analysis.dietLifestyle;

  // Normalize data for display
  const recommendations: Record<TabId, any[]> = {
    diet: diet?.recommendations || [],
    exercise: exercise || [],
    sleep: sleep || [],
    lifestyle: lifestyle || []
  };

  const meals = diet?.suggestedMeals || [];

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
              className={`flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition-colors ${activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
            >
              <img src={tab.icon} alt={tab.label} className="w-5 h-5 object-contain" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'diet' && meals.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-6 font-serif text-xl font-bold text-gray-900">
              Suggested Meals
            </h3>
            <div className="space-y-8">
              {meals.map((meal: any, idx: number) => (
                <Card key={idx} className="overflow-hidden border-l-4 border-l-accent-500">
                  <div className="flex flex-col gap-6 lg:flex-row">
                    <div className="shrink-0 lg:w-80 bg-gray-100 flex items-center justify-center rounded-lg overflow-hidden min-h-[200px]">
                      {getMealImage(meal.name) ? (
                        <img
                          src={getMealImage(meal.name)}
                          alt={meal.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            (e.target as HTMLImageElement).nextElementSibling?.removeAttribute('hidden');
                          }}
                        />
                      ) : null}
                      <span className={`text-gray-400 text-sm font-medium p-8 ${getMealImage(meal.name) ? 'hidden' : ''}`}>
                        {getMealImage(meal.name) ? 'Image not found' : 'Meal Image Placeholder'}
                      </span>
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
                      {/* Search query link could go here */}
                      <p className="mt-4 text-xs text-gray-500">
                        Tip: Search "{meal.searchQuery || meal.name}" on YouTube for recipes.
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {recommendations[activeTab] && recommendations[activeTab].length > 0 ? (
            recommendations[activeTab].map((rec: any, i: number) => (
              <Card key={i} className="border-l-4 border-l-accent-500">
                <h3 className="font-serif text-xl font-bold text-gray-900">
                  {rec.title}
                </h3>
                <p className="mt-3 text-base font-medium text-gray-700 leading-relaxed">
                  {rec.description}
                </p>
                {rec.steps && (
                  <ul className="mt-5 space-y-3">
                    {rec.steps.map((step: string, j: number) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 text-base font-medium text-gray-800"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-500" />
                        {step}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ))
          ) : (
            <div className="p-4 bg-gray-50 text-gray-500 rounded-lg">
              No specific recommendations for this category.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
