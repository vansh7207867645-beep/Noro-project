

"use client";

import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Lightbulb } from "lucide-react";
import Link from "next/link";
import type { StrategicIntelligenceMatrix, StrategicDimension } from "@/lib/types";

const pillarToAction: { [key in StrategicDimension['name']]: { page: string; gain: string } } = {
    'Cognitive Rigor': { page: "/dashboard/my-grades", gain: "+5.8%" },
    'Impact Quantification': { page: "/dashboard/brag-sheet", gain: "+4.5%" },
    'Narrative Coherence': { page: "/dashboard/career-explorer", gain: "+3.2%" },
    'Competitive Differentiation': { page: "/dashboard/extracurriculars", gain: "+5.1%" },
    'Institutional Fit': { page: "/dashboard", gain: "+2.8%" },
    'Momentum Vector': { page: "/dashboard/timeline", gain: "+3.5%" },
};


export const StrategicLeverageEngine = React.memo(function StrategicLeverageEngine({ matrix }: { matrix: StrategicIntelligenceMatrix | undefined | null }) {
    
    const nextMoves = useMemo(() => {
        if (!matrix) return [];
        
        return Object.values(matrix)
            .sort((a, b) => a.score - b.score) // Sort by lowest score
            .slice(0, 3)
            .map(dimension => {
                const action = pillarToAction[dimension.name];
                return action ? { message: dimension.leverageActions[0], ...action } : null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);

    }, [matrix]);

    return (
         <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Lightbulb className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">High-Leverage Actions</CardTitle>
                </div>
                 <CardDescription>Your top 3 areas for improvement, ranked by potential impact on your Genome Health Score.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {nextMoves.length > 0 ? nextMoves.map((item, index) => (
                    <Link href={item.page} key={index} className="block p-3 rounded-lg border bg-card/50 hover:border-primary/50 transition-colors">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-sm">{index + 1}. {item.message}</p>
                            </div>
                            <div className="text-right ml-2 flex-shrink-0">
                                <p className="font-bold text-green-400 text-lg">{item.gain}</p>
                                <p className="text-xs text-muted-foreground">Est. Gain</p>
                            </div>
                        </div>
                    </Link>
                )) : (
                    <p className="text-sm text-center text-muted-foreground py-4">Awaiting profile data to calculate leverage actions.</p>
                )}
            </CardContent>
             <CardFooter>
                <Button asChild className="w-full" variant="secondary">
                    <Link href="/dashboard/suggestions">Explore All Opportunities <ArrowRight className="h-4 w-4 ml-2"/></Link>
                </Button>
            </CardFooter>
        </Card>
    );
});
