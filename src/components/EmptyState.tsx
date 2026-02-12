import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon = '📋', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50/50 px-8 py-16 text-center">
      <span className="mb-4 text-5xl" aria-hidden>
        {icon}
      </span>
      <h3 className="font-serif text-xl font-bold text-gray-900">{title}</h3>
      <p className="mt-2 max-w-sm font-medium text-gray-600">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
