import React, { useState } from 'react';
import type { BloodMarker } from '../data/markers';
import { REFERENCE_RANGES } from '../data/markers';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { UploadCloud, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

import { uploadBloodReport } from '../services/api';
import type { UploadResponse } from '../services/api';

interface InputSectionProps {
    onAddMarker: (marker: BloodMarker) => void;
    onAnalyzeComplete: (response: UploadResponse) => void;
}

export const InputSection: React.FC<InputSectionProps> = ({ onAddMarker, onAnalyzeComplete }) => {
    const [mode, setMode] = useState<'manual' | 'upload'>('manual');
    const [uploading, setUploading] = useState(false);

    // Manual form state
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [unit, setUnit] = useState('');

    const handleAdd = () => {
        if (!name || !value) return;

        // Try to find default range if known name, else use generic
        const defaultRange = REFERENCE_RANGES[name] || { min: 0, max: 100, unit: unit || 'units' };

        const newMarker: BloodMarker = {
            id: Date.now().toString(),
            name,
            value: parseFloat(value),
            unit: unit || defaultRange.unit,
            range: { min: defaultRange.min, max: defaultRange.max }
        };

        onAddMarker(newMarker);
        setName('');
        setValue('');
        setUnit('');
    };

    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            // Validate file type
            const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
            if (!validTypes.includes(file.type)) {
                alert('Invalid file type. Please upload a PDF or image file (PNG/JPG).');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            // Validate file size (max 100MB)
            const maxSize = 100 * 1024 * 1024; // 100MB
            if (file.size > maxSize) {
                alert('File is too large. Please upload a file smaller than 10MB.');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            setUploading(true);
            try {
                const result = await uploadBloodReport(file);
                
                // Validate result before using it
                if (!result || !result.extracted_markers || !result.analysis) {
                    throw new Error('Invalid response from server');
                }
                
                onAnalyzeComplete(result);
            } catch (err: any) {
                console.error("Upload error", err);
                const errorMessage = err?.message || 'Failed to upload/analyze file. Please try again.';
                alert(errorMessage);
            } finally {
                setUploading(false);
                // Reset input
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <Card className="mb-6">
            <CardContent className="p-0">
                <div className="flex border-b">
                    <button
                        onClick={() => setMode('manual')}
                        className={cn("flex-1 py-3 text-sm font-medium transition-colors hover:bg-slate-50", mode === 'manual' ? "border-b-2 border-blue-600 text-blue-600" : "text-slate-500")}
                    >
                        Manual Entry
                    </button>
                    <button
                        onClick={() => setMode('upload')}
                        className={cn("flex-1 py-3 text-sm font-medium transition-colors hover:bg-slate-50", mode === 'upload' ? "border-b-2 border-blue-600 text-blue-600" : "text-slate-500")}
                    >
                        Upload Report
                    </button>
                </div>

                <div className="p-6">
                    {mode === 'manual' ? (
                        <div className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 space-y-2 w-full">
                                <label className="text-xs font-semibold text-slate-500 uppercase">Marker Name</label>
                                <Input
                                    placeholder="e.g. Glucose"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    list="markers-list"
                                />
                                <datalist id="markers-list">
                                    {Object.keys(REFERENCE_RANGES).map(k => <option key={k} value={k} />)}
                                </datalist>
                            </div>
                            <div className="w-full md:w-32 space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase">Value</label>
                                <Input
                                    type="number"
                                    placeholder="0.0"
                                    value={value}
                                    onChange={e => setValue(e.target.value)}
                                />
                            </div>
                            <div className="w-full md:w-24 space-y-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase">Unit</label>
                                <Input
                                    placeholder="mg/dL"
                                    value={unit}
                                    onChange={e => setUnit(e.target.value)}
                                />
                            </div>
                            <Button onClick={handleAdd} className="w-full md:w-auto">
                                <Plus className="w-4 h-4 mr-2" />
                                Add
                            </Button>
                        </div>
                    ) : (
                        <div
                            className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer"
                            onClick={handleUploadClick}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept=".pdf,image/png,image/jpeg,image/jpg"
                                onChange={handleFileSelect}
                            />
                            <div className="bg-blue-50 p-4 rounded-full mb-4">
                                {uploading ? <Loader2 className="w-8 h-8 text-blue-600 animate-spin" /> : <UploadCloud className="w-8 h-8 text-blue-600" />}
                            </div>
                            {uploading ? (
                                <div>
                                    <p className="font-medium text-slate-900">Scanning Document...</p>
                                    <p className="text-sm text-slate-500 mt-1">AI extracting blood markers...</p>
                                </div>
                            ) : (
                                <div>
                                    <p className="font-medium text-slate-900">Click to Upload Blood Report</p>
                                    <p className="text-sm text-slate-500 mt-1">Supports PDF & Images (PNG/JPG)</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

function Loader2(props: any) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("animate-spin", props.className)}
            {...props}
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
