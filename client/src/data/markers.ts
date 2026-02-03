export interface BloodMarker {
    id: string;
    name: string;
    value: number;
    unit: string;
    range: {
        min: number;
        max: number;
    };
}

export type AnalysisStatus = "Normal" | "High" | "Low" | "Critical";

export interface AnalysisResult {
    name: string;
    status: AnalysisStatus;
    analysis: string;
}

export interface AnalysisResponse {
    results: AnalysisResult[];
    summary: string;
}

// Common reference ranges for visualization (Adults generally)
// Note: These are simplified for the demo.
export const REFERENCE_RANGES: Record<string, { min: number, max: number, unit: string }> = {
    "Hemoglobin": { min: 13.5, max: 17.5, unit: "g/dL" },
    "Glucose": { min: 70, max: 99, unit: "mg/dL" },
    "Total Cholesterol": { min: 0, max: 200, unit: "mg/dL" },
    "HDL Cholesterol": { min: 40, max: 60, unit: "mg/dL" }, // Higher is better often
    "LDL Cholesterol": { min: 0, max: 100, unit: "mg/dL" },
    "Triglycerides": { min: 0, max: 150, unit: "mg/dL" },
    "Platelets": { min: 150, max: 450, unit: "K/µL" },
    "WBC": { min: 4500, max: 11000, unit: "/µL" },
    "RBC": { min: 4.5, max: 5.9, unit: "M/µL" },
};

export const MOCK_FILE_DATA: BloodMarker[] = [
    { id: "1", name: "Glucose", value: 115, unit: "mg/dL", range: REFERENCE_RANGES["Glucose"] },
    { id: "2", name: "Total Cholesterol", value: 210, unit: "mg/dL", range: REFERENCE_RANGES["Total Cholesterol"] },
    { id: "3", name: "Hemoglobin", value: 14.2, unit: "g/dL", range: REFERENCE_RANGES["Hemoglobin"] },
    { id: "4", name: "WBC", value: 8500, unit: "/µL", range: REFERENCE_RANGES["WBC"] },
];
