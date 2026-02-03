import type { BloodMarker } from '../data/markers';
import { Card, CardContent } from './ui/card';
import { cn } from '../lib/utils';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface MarkerCardProps {
    marker: BloodMarker;
    analysisStatus?: "Normal" | "High" | "Low" | "Critical";
}

export const MarkerCard: React.FC<MarkerCardProps> = ({ marker, analysisStatus }) => {
    // Simple frontend logic for progress bar if analysisStatus is not provided
    // Ideally backend provides status, but for immediate feedback we can map

    // Calculate percentage for progress bar
    // Range is marker.range.min to marker.range.max.
    // We want to show a bit outside the range too, usually 0 to 1.5x max.
    const maxScale = marker.range.max * 1.5;
    const percentage = Math.min((marker.value / maxScale) * 100, 100);

    // Status colors
    const getStatusColor = () => {
        if (analysisStatus === "High" || analysisStatus === "Critical") return "bg-red-500 text-red-600";
        if (analysisStatus === "Low") return "bg-yellow-500 text-yellow-600";
        return "bg-green-500 text-green-600";
    };

    const colorClass = getStatusColor();
    const isNormal = !analysisStatus || analysisStatus === "Normal";

    return (
        <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-gray-800">{marker.name}</h4>
                    {isNormal ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                        <AlertTriangle className={cn("w-5 h-5", colorClass.split(" ")[1])} />
                    )}
                </div>

                <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-2xl font-bold">{marker.value}</span>
                    <span className="text-sm text-gray-500">{marker.unit}</span>
                </div>

                {/* Range Bar Component */}
                <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                    {/* Normal Range Zone (Background highlight for reference) 
                        Suppose 0 to maxScale. 
                        Start % = (min / maxScale) * 100
                        Width % = ((max - min) / maxScale) * 100
                    */}
                    <div
                        className="absolute h-full bg-green-200 opacity-60"
                        style={{
                            left: `${(marker.range.min / maxScale) * 100}%`,
                            width: `${((marker.range.max - marker.range.min) / maxScale) * 100}%`
                        }}
                    />

                    {/* Value Indicator */}
                    <div
                        className={cn("h-full transition-all duration-500 rounded-full", colorClass.split(" ")[0])}
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>0</span>
                    <span className="font-medium text-gray-500">Normal: {marker.range.min} - {marker.range.max}</span>
                    <span>{maxScale}</span>
                </div>
            </CardContent>
        </Card>
    );
};
