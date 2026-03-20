
"use client";

import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GitBranch } from "lucide-react";
import type { Student } from "@/lib/types";

export const ImpactPropagationCard = React.memo(function ImpactPropagationCard({ student }: { student: Student | null }) {
    
    const { impactScore, topActivity, leadershipDepth, breadth } = useMemo(() => {
        if (!student?.noroPillars) return { impactScore: 0, topActivity: null, leadershipDepth: 0, breadth: 0 };
        
        // Updated to use new pillar names
        const score = (student.noroPillars.leadershipCentrality + student.noroPillars.initiativeDensity) / 2;

        const allEcs = student.extracurriculars ? Object.values(student.extracurriculars).flat() : [];
        
        const sortedEcs = [...allEcs].sort((a, b) => {
            const tierOrder = { 'Tier 1': 4, 'Tier 2': 3, 'Tier 3': 2, 'Tier 4': 1 };
            // Handle cases where tier might be undefined
            const tierA = a.tier || 'Tier 4';
            const tierB = b.tier || 'Tier 4';
            return tierOrder[tierB] - tierOrder[tierA];
        });

        const top = sortedEcs.length > 0 ? sortedEcs[0] : null;

        return {
            impactScore: Math.round(score),
            topActivity: top ? { title: top.title, tier: top.tier } : null,
            leadershipDepth: allEcs.filter(ec => ec.tier === 'Tier 1').length,
            breadth: allEcs.length,
        };
    }, [student]);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <GitBranch className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">Impact Propagation</CardTitle>
                </div>
                <CardDescription>
                    Measures the true impact of your extracurriculars beyond just participation.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="text-center">
                     <p className="text-sm text-muted-foreground">Total Impact Score</p>
                     <p className="text-5xl font-headline text-primary">{impactScore}</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-2 rounded-md bg-muted/50 border">
                        <p className="text-xs text-muted-foreground">Leadership Depth</p>
                        <p className="font-semibold">{leadershipDepth} Tier 1</p>
                    </div>
                     <div className="p-2 rounded-md bg-muted/50 border">
                        <p className="text-xs text-muted-foreground">Breadth</p>
                        <p className="font-semibold">{breadth} Activities</p>
                    </div>
                 </div>
                 {topActivity && (
                    <div className="text-center p-3 rounded-md bg-muted/50 border">
                        <p className="text-xs text-muted-foreground">Highest Impact Activity ({topActivity.tier})</p>
                        <p className="font-semibold truncate">{topActivity.title}</p>
                    </div>
                 )}
            </CardContent>
        </Card>
    );
});
