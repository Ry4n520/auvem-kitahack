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

const REPORTS_CACHE_KEY = 'vitasense.reports.cache.v1';

function safeParseJson<T>(raw: string | null): T | null {
    if (!raw) return null;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return null;
    }
}

function readReportsCache(): any[] | null {
    return safeParseJson<any[]>(localStorage.getItem(REPORTS_CACHE_KEY));
}

function writeReportsCache(reports: any[]) {
    try {
        localStorage.setItem(REPORTS_CACHE_KEY, JSON.stringify(reports));
    } catch {
        // ignore quota/serialization errors in dev
    }
}

export function clearReportsCache() {
    try {
        localStorage.removeItem(REPORTS_CACHE_KEY);
    } catch {
        // ignore
    }
}

export const getReports = async (): Promise<any[]> => {
    try {
        const res = await fetch(`${API_BASE}/reports`);
        if (!res.ok) throw new Error('Failed to fetch reports');
        const data = await res.json();
        if (Array.isArray(data)) writeReportsCache(data);
        return data;
    } catch (err) {
        const cached = readReportsCache();
        if (cached) return cached;
        throw err;
    }
};

export const getLatestReport = async (): Promise<Report | null> => {
    try {
        const res = await fetch(`${API_BASE}/reports/latest`);
        if (!res.ok) throw new Error('Failed to fetch report');
        const data = await res.json();

        // keep cache in sync
        const cached = readReportsCache() || [];
        if (data && data.id) {
            const next = [data, ...cached.filter((r: any) => r?.id !== data.id)];
            writeReportsCache(next);
        }

        return data; // returns null if no reports
    } catch (err) {
        const cached = readReportsCache();
        if (cached && cached.length) return cached[0] as Report;
        throw err;
    }
};

export const getReport = async (id: string): Promise<Report> => {
    try {
        const res = await fetch(`${API_BASE}/reports/${id}`);
        if (!res.ok) throw new Error('Failed to fetch report');
        const data = await res.json();

        // update cache entry
        const cached = readReportsCache() || [];
        const next = [data, ...cached.filter((r: any) => r?.id !== data?.id)];
        writeReportsCache(next);

        return data;
    } catch (err) {
        const cached = readReportsCache();
        const hit = cached?.find((r: any) => r?.id === id);
        if (hit) return hit as Report;
        throw err;
    }
};

export const deleteReport = async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/reports/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete report');

    // update cache
    const cached = readReportsCache();
    if (cached) writeReportsCache(cached.filter((r: any) => r?.id !== id));
};
