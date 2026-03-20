
"use client";

import React from 'react';
import type { CoreScores } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type ScoreDetail = {
    label: string;
    description: string;
    color: string;
};

const scoreDetails: { [key in keyof CoreScores]: ScoreDetail } = {
    academicStrength: { 
        label: 'Academic Strength', 
        description: 'Your normalized academic profile vs. benchmarks, combining scores, rigor, and trend.', 
        color: 'bg-green-500' 
    },
    ecDepth: { 
        label: 'EC Depth', 
        description: 'Quantifies the quality and specialization of your extracurriculars, rewarding focus in a few areas.', 
        color: 'bg-sky-500'
    },
    leadership: {
        label: 'Leadership',
        description: 'Measures your demonstrated leadership roles and their scale of impact.',
        color: 'bg-blue-500'
    },
    intellectualCuriosity: {
        label: 'Intellectual Curiosity',
        description: "Analyzes self-initiated projects, research, and reading that go beyond the curriculum.",
        color: 'bg-purple-500'
    },
    narrativeCohesion: { 
        label: 'Narrative Cohesion', 
        description: "Analyzes the thematic alignment between your stated interests, essays, and activities.",
        color: 'bg-fuchsia-500'
    },
    strategicPositioning: { 
        label: 'Strategic Positioning', 
        description: 'Evaluates your profile based on major competitiveness and demographic advantages.', 
        color: 'bg-yellow-500' 
    },
    financialViability: { 
        label: 'Financial Viability', 
        description: 'Assesses your eligibility for need-based aid and merit scholarships.', 
        color: 'bg-red-500' 
    },
};

export function CoreScoresDisplay({ scores }: { scores: CoreScores }) {
    return (
        <TooltipProvider>
            <div className="space-y-4">
                {Object.entries(scores).map(([key, value]) => {
                    const detail = scoreDetails[key as keyof CoreScores];
                    if (!detail) {
                        return null; // Gracefully handle unexpected scores
                    }
                    return (
                        <Tooltip key={key}>
                            <TooltipTrigger asChild>
                                <div className="space-y-1 cursor-help">
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm font-medium">{detail.label}</p>
                                        <p className="text-sm font-bold text-primary">{value}</p>
                                    </div>
                                    <Progress value={value} className="h-2" indicatorClassName={detail.color} />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{detail.description}</p>
                            </TooltipContent>
                        </Tooltip>
                    );
                })}
            </div>
        </TooltipProvider>
    );
}
