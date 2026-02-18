import axios from 'axios';
import type { BloodMarker, AnalysisResponse } from '../data/markers';

const API_URL = 'http://localhost:3000/api';

export const analyzeBloodWork = async (markers: BloodMarker[]): Promise<AnalysisResponse> => {
    try {
        // Strip out frontend-only basic range/id fields if backend only needs names/values/units
        // But backend prompt uses all fields, so sending full object is fine.
        const response = await axios.post<AnalysisResponse>(`${API_URL}/analyze`, { markers });
        return response.data;
    } catch (error) {
        console.error("Analysis failed:", error);
        throw error;
    }
};

export interface UploadResponse {
    extracted_markers: BloodMarker[];
    analysis: AnalysisResponse;
}

export const uploadBloodReport = async (file: File): Promise<UploadResponse> => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await axios.post<UploadResponse>(`${API_URL}/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            timeout: 300000 // 5 minutes timeout for large files + AI processing
        });

        // Validate response structure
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
        console.error("Upload failed:", error);

        // Provide user-friendly error messages
        if (error.response) {
            // Server responded with error status
            const errorMessage = error.response.data?.error || error.response.data?.message || 'Server error occurred';
            throw new Error(errorMessage);
        } else if (error.request) {
            // Request made but no response
            throw new Error('No response from server. Please check if the server is running.');
        } else {
            // Something else happened
            throw new Error(error.message || 'An unexpected error occurred');
        }
    }
};
