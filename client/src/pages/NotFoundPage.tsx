import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
            <div className="text-center max-w-md">
                <p className="text-7xl font-bold text-blue-600 mb-4">404</p>
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Page Not Found</h1>
                <p className="text-slate-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
                <Link
                    to="/"
                    className="inline-flex items-center justify-center bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                >
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
};
