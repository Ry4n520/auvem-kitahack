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
            }
        });
        return response.data;
    } catch (error) {
        console.error("Upload failed:", error);
        throw error;
    }
};
