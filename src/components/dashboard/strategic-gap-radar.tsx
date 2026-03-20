

"use client";

import React, { useMemo } from 'react';
import type { NoroPillars } from "@/lib/types";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, TrendingDown } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const pillarDetails: { [key in keyof NoroPillars]: { label: string, insight: string } } = {
    academicDepth: { label: "Academic Depth", insight: "Improve grades in core subjects and take more rigorous courses (AP/HL)." },
    academicConsistency: { label: "Consistency", insight: "Show a consistent upward trend in your grades each year." },
    intellectualArchitecture: { label: "Intellect", insight: "Pursue a formal research project or enter a national academic Olympiad to build intellectual depth." },
    researchPenetration: { label: "Research", insight: "Engage in deeper research, formal or informal, to showcase expertise in a niche area." },
    leadershipCentrality: { label: "Leadership", insight: "Aim for founder or president roles in new or existing clubs to demonstrate centrality." },
    initiativeDensity: { label: "Initiative", insight: "Focus on starting new projects or ventures to increase the density of your initiatives." },
    competitiveAlignment: { label: "Alignment", insight: "Align your activities and coursework more closely with your stated major and target university's strengths." },
    strategicMomentum: { label: "Momentum", insight: "Maintain a positive growth trajectory in your activities and academics; show increasing impact over time." },
    executionReliability: { label: "Execution", insight: "Consistently complete tasks on your roadmap to demonstrate reliability and follow-through." },
};

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const detail = pillarDetails[data.originalKey as keyof NoroPillars];
        const userValue = payload.find((p: any) => p.dataKey === 'userScore')?.value || 0;
        const benchmarkValue = payload.find((p: any) => p.dataKey === 'benchmarkScore')?.value || 0;
        const gap = benchmarkValue - userValue;

        return (
            <div className="p-3 rounded-lg border bg-background/90 text-card-foreground shadow-lg max-w-xs backdrop-blur-sm">
                <p className="font-bold text-lg text-primary">{`${data.subject}`}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-sm">
                    <span className="font-semibold text-muted-foreground">Your Score:</span><span className="font-bold text-primary text-right">{Math.round(userValue)}</span>
                    <span className="font-semibold text-muted-foreground">T20 Median:</span><span className="font-bold text-secondary-foreground text-right">{benchmarkValue}</span>
                    <span className="font-semibold text-muted-foreground">Gap:</span><span className={`font-bold text-right ${gap > 0 ? 'text-destructive' : 'text-green-400'}`}>{gap > 0 ? `-${gap.toFixed(0)}`: `+${(-gap).toFixed(0)}`}</span>
                </div>
                {detail && <p className="text-xs text-muted-foreground mt-3 pt-2 border-t border-border/50">{detail.insight}</p>}
            </div>
        );
    }
    return null;
};


export const StrategicGapRadar = React.memo(function StrategicGapRadar({ pillars, benchmark, universityName }: { pillars: NoroPillars, benchmark: NoroPillars, universityName: string }) {
    
    const radarData = useMemo(() => Object.keys(pillars)
      .map(key => {
        const pillarKey = key as keyof NoroPillars;
        const detail = pillarDetails[pillarKey];
        if (!detail) return null;
        return {
            subject: detail.label,
            userScore: pillars[pillarKey] || 0,
            benchmarkScore: benchmark ? (benchmark[pillarKey] || 0) : 0,
            fullMark: 100,
            originalKey: pillarKey,
        };
    }).filter((item): item is NonNullable<typeof item> => !!item), [pillars, benchmark]);

    const topGaps = useMemo(() => {
        if (!benchmark) return [];
        return radarData
            .map(d => ({ name: d.subject, gap: d.benchmarkScore - d.userScore }))
            .filter(d => d.gap > 5) // Only show meaningful gaps
            .sort((a, b) => b.gap - a.gap)
            .slice(0, 3);
    }, [radarData, benchmark]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-xl flex items-center gap-2">
                    <BrainCircuit className="text-primary h-6 w-6"/>
                    Top-University Rigor Index
                </CardTitle>
                <CardDescription>
                    Your 9-pillar profile benchmarked against the median for admitted students at {universityName}.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-8 lg:grid-cols-2">
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                            <defs>
                                <radialGradient id="userFill" cx="50%" cy="50%" r="50%">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                                </radialGradient>
                                <radialGradient id="benchmarkFill" cx="50%" cy="50%" r="50%">
                                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.7}/>
                                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0.1}/>
                                </radialGradient>
                            </defs>
                            <PolarGrid stroke="hsl(var(--border))"/>
                            <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="T20 Median" dataKey="benchmarkScore" stroke="hsl(var(--secondary))" fill="url(#benchmarkFill)" fillOpacity={0.6} />
                            <Radar name="Your Profile" dataKey="userScore" stroke="hsl(var(--primary))" fill="url(#userFill)" fillOpacity={0.8} />
                            <Tooltip content={<CustomTooltip />} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                 <div className="space-y-4 my-auto">
                    <h4 className="font-semibold flex items-center gap-2 text-lg"><TrendingDown className="h-5 w-5 text-destructive"/> Top 3 Strategic Gaps</h4>
                    <div className="space-y-4">
                        {topGaps.length > 0 ? topGaps.map(gap => (
                            <div key={gap.name}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-muted-foreground">{gap.name}</span>
                                    <span className="font-bold text-destructive">-{gap.gap.toFixed(0)} pts</span>
                                </div>
                                <Progress value={100 - gap.gap} className="h-2" indicatorClassName="bg-destructive/80" />
                            </div>
                        )) : (
                            <div className="text-center text-muted-foreground py-6">
                                <p className="font-semibold text-green-500">No significant gaps detected!</p>
                                <p className="text-sm">Your profile is closely aligned with the T20 median.</p>
                            </div>
                        )}
                    </div>
                     <p className="text-xs text-muted-foreground pt-4 border-t border-border">
                        This analysis highlights where your profile most differs from the median. Closing these gaps will have the highest impact.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
});
