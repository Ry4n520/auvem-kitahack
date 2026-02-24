import React from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <Link to="/" className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
                        <Activity className="w-5 h-5" />
                        <span className="font-semibold">Blood Lab Analyzer</span>
                    </Link>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Privacy Policy</h1>
                    <p className="text-sm text-slate-400 mb-8">Last updated: February 2026</p>

                    <div className="prose prose-slate max-w-none space-y-6 text-slate-700 text-sm leading-relaxed">
                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">1. Information We Collect</h2>
                            <p>When you use Blood Lab Analyzer, we collect:</p>
                            <ul className="list-disc pl-5 space-y-1 mt-2">
                                <li><strong>Account information:</strong> Email address and authentication data managed by Firebase Authentication.</li>
                                <li><strong>Health data:</strong> Blood test markers and values you upload or manually enter.</li>
                                <li><strong>Analysis results:</strong> AI-generated interpretations of your blood test data.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">2. How We Use Your Data</h2>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>To provide AI-powered blood test analysis using Google Gemini.</li>
                                <li>To store your reports securely in Firebase Firestore for your convenience.</li>
                                <li>To improve the accuracy and quality of our service.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">3. Third-Party Services</h2>
                            <p>We use the following third-party services:</p>
                            <ul className="list-disc pl-5 space-y-1 mt-2">
                                <li><strong>Google Firebase:</strong> Authentication and database storage.</li>
                                <li><strong>Google Gemini API:</strong> AI analysis of blood test data. Your marker data is sent to Google's servers for processing.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">4. Data Security</h2>
                            <p>
                                Your data is stored securely in Firebase Firestore with access controlled by Firebase Authentication.
                                Only you can access your reports. Data in transit is encrypted via HTTPS.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">5. Your Rights</h2>
                            <p>You have the right to:</p>
                            <ul className="list-disc pl-5 space-y-1 mt-2">
                                <li>Access all data we hold about you.</li>
                                <li>Request deletion of your account and all associated data.</li>
                                <li>Export your analysis reports.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">6. Medical Disclaimer</h2>
                            <p>
                                Blood Lab Analyzer is for <strong>educational and informational purposes only</strong>.
                                It is <strong>not a substitute for professional medical advice</strong>, diagnosis, or treatment.
                                Always consult your physician or qualified health provider with any questions about your health.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-lg font-semibold text-slate-800 mb-2">7. Contact</h2>
                            <p>
                                For questions about this policy, please open an issue on our{' '}
                                <a href="https://github.com/Ry4n520/auvem-kitahack" className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                                    GitHub repository
                                </a>.
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};
