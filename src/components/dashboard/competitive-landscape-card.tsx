

"use client";

import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart } from "lucide-react";
import type { Student } from "@/lib/types";

// This is a mock function to convert a score (0-100) to a percentile.
// In a real backend, this would query an anonymized dataset.
const scoreToPercentile = (score: number) => {
    if (isNaN(score) || score === 0) return 0;
    // A non-linear conversion to make it feel more realistic.
    return Math.round(10 + (score / 100) * 85);
};

export const CompetitiveLandscapeCard = React.memo(function CompetitiveLandscapeCard({ student }: { student: Student | null }) {
    
    const landscapeData = useMemo(() => {
        const pillars = student?.noroPillars;
        if (!pillars) return [];

        const schoolPercentile = student?.school ? scoreToPercentile(pillars.academicDepth * 0.5 + pillars.academicConsistency * 0.5) : 0;

        return [
            { metric: "Academics", percentile: scoreToPercentile((pillars.academicDepth + pillars.academicConsistency) / 2), cohort: "Global applicants for T20 CS" },
            { metric: "Impact & Leadership", percentile: scoreToPercentile((pillars.leadershipCentrality + pillars.initiativeDensity) / 2), cohort: "Global applicants for T20 CS" },
            { metric: "School Cohort (Academics)", percentile: schoolPercentile, cohort: student?.school || 'Your School' },
        ];
    }, [student]);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <BarChart className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">Competitive Landscape</CardTitle>
                </div>
                <CardDescription>Your anonymous ranking against similar applicant profiles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {landscapeData.map((data, index) => (
                     <div key={index}>
                        <div className="flex justify-between items-baseline">
                            <p className="font-medium text-sm">{data.metric}</p>
                            <p className="font-bold text-primary text-lg">{data.percentile > 0 ? `Top ${100-data.percentile}%` : 'N/A'}</p>
                        </div>
                         <Progress value={data.percentile} className="h-2 mt-1" />
                        <p className="text-xs text-muted-foreground mt-1">{data.percentile > 0 ? `vs. ${data.cohort}` : 'Awaiting data...'}</p>
                     </div>
                ))}
            </CardContent>
        </Card>
    );
});
