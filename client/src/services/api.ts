import axios from 'axios';
import { auth } from '../config/firebase';
import type { BloodMarker, AnalysisResponse } from '../data/markers';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Helper to get Firebase ID token for authenticated requests
const getAuthHeaders = async (): Promise<Record<string, string>> => {
    const user = auth.currentUser;
    if (!user) return {};
    const token = await user.getIdToken();
    return { Authorization: `Bearer ${token}` };
};

export const analyzeBloodWork = async (markers: BloodMarker[]): Promise<AnalysisResponse> => {
    try {
        const headers = await getAuthHeaders();
        const response = await axios.post<AnalysisResponse>(`${API_URL}/analyze`, { markers }, { headers });
        return response.data;
    } catch (error) {
        console.error('Analysis failed:', error);
        throw error;
    }
};

export interface UploadResponse {
    extracted_markers: BloodMarker[];
    analysis: AnalysisResponse;
}

export const uploadBloodReport = async (file: File): Promise<UploadResponse> => {
    try {
        const headers = await getAuthHeaders();
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post<UploadResponse>(`${API_URL}/upload`, formData, {
            headers: {
                ...headers,
                'Content-Type': 'multipart/form-data',
            },
            timeout: 300000,
        });

        if (!response.data) {
            throw new Error('Empty response from server');
        }

        if (!response.data.extracted_markers || !Array.isArray(response.data.extracted_markers)) {
            throw new Error('Invalid response: missing extracted_markers');
        }

        if (!response.data.analysis) {
            throw new Error('Invalid response: missing analysis');
        }

        return response.data;
    } catch (error: any) {
        console.error('Upload failed:', error);

        if (error.response) {
            const errorMessage = error.response.data?.error || error.response.data?.message || 'Server error occurred';
            throw new Error(errorMessage);
        } else if (error.request) {
            throw new Error('No response from server. Please check if the server is running.');
        } else {
            throw new Error(error.message || 'An unexpected error occurred');
        }
    }
};
