export interface Report {
    id: string;
    timestamp: string;
    type?: string;
    markers?: any[];
    extracted_markers?: any[];
    analysis: {
        summary: string;
        results: any[];
        dietLifestyle?: {
            diet: {
                recommendations: any[];
                suggestedMeals: any[];
            };
            exercise: any[];
            sleep: any[];
            lifestyle: any[];
        };
        detailedInsights?: any[];
    };
}

const API_BASE = 'http://localhost:3000/api';

export const getReports = async (): Promise<any[]> => {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
};

export const getLatestReport = async (): Promise<Report | null> => {
    const res = await fetch(`${API_BASE}/reports/latest`);
    if (!res.ok) throw new Error('Failed to fetch report');
    const data = await res.json();
    return data; // returns null if no reports
};

export const getReport = async (id: string): Promise<Report> => {
    const res = await fetch(`${API_BASE}/reports/${id}`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json();
};

export const deleteReport = async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/reports/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete report');
};
