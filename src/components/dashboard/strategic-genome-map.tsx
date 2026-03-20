
"use client";

import React, { useState, useMemo, memo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Check, TrendingUp, X, ArrowUp, ArrowDown, ArrowRight, TrendingDownIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { StrategicDimension, StrategicIntelligenceMatrix } from '@/lib/types';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

const IntelligenceDrawer = memo(({ dimension, isOpen, onOpenChange }: { dimension: StrategicDimension | null, isOpen: boolean, onOpenChange: (isOpen: boolean) => void }) => {
    if (!dimension) return null;

    const TrendIcon = dimension.momentum === 'up' ? ArrowUp : dimension.momentum === 'down' ? ArrowDown : ArrowRight;
    const trendColor = dimension.momentum === 'up' ? 'text-green-400' : dimension.momentum === 'down' ? 'text-destructive' : 'text-yellow-400';

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent className="w-[400px] sm:w-[540px] bg-card/95 backdrop-blur-lg border-l-border">
                <SheetHeader>
                    <SheetTitle className="text-primary text-2xl font-headline">{dimension.name}</SheetTitle>
                    <SheetDescription>Deep dive into the metrics shaping this strategic dimension.</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                    <Card className="bg-background/50">
                        <CardHeader className="flex-row items-center justify-between pb-2">
                             <CardTitle className="text-sm font-medium">Core Score</CardTitle>
                             <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                        </CardHeader>
                        <CardContent>
                             <div className="text-5xl font-bold text-primary">{dimension.score}</div>
                             <p className="text-xs text-muted-foreground">Gap to Top 10%: <span className="text-destructive font-semibold">-{dimension.gap} pts</span></p>
                        </CardContent>
                    </Card>

                    <Card className="bg-background/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Metric Breakdown</CardTitle>
                            <CardDescription>The sub-parameters contributing to this score.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {dimension.metrics.map(metric => (
                                <div key={metric.name} className="flex justify-between items-center text-sm">
                                    <p className="text-muted-foreground">{metric.name}</p>
                                    <p className="font-mono font-semibold">{typeof metric.value === 'number' ? metric.value.toFixed(2) : metric.value}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                     <Card className="bg-background/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Competitive Analysis</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div>
                                <div className="flex justify-between text-sm">
                                    <p>Cohort Percentile</p>
                                    <p className="font-bold">{dimension.percentile}th</p>
                                </div>
                                <Progress value={dimension.percentile} className="h-2 mt-1" />
                            </div>
                             <div className="h-[80px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={dimension.history}>
                                        <YAxis domain={['dataMin - 5', 'dataMax + 5']} hide/>
                                        <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false}/>
                                    </LineChart>
                                </ResponsiveContainer>
                                <p className="text-xs text-center text-muted-foreground -mt-2">3-Month Trend</p>
                            </div>
                        </CardContent>
                    </Card>

                     <Card className="bg-background/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Leverage & Sensitivity</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                           <div className="flex justify-between">
                                <p>Elasticity Coefficient</p>
                                <p className="font-mono font-semibold">{dimension.elasticity.toFixed(2)}</p>
                            </div>
                            <div className="flex justify-between">
                                <p>Sensitivity (+10% Effort)</p>
                                <p className="font-mono font-semibold text-green-400">~ +{dimension.sensitivity.toFixed(1)} pts</p>
                            </div>
                             <div>
                                <p className="font-semibold mb-1">Top Leverage Actions:</p>
                                <ul className="list-disc list-inside text-muted-foreground text-xs space-y-1">
                                    {dimension.leverageActions.map((action, i) => <li key={i}>{action}</li>)}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </SheetContent>
        </Sheet>
    );
});
IntelligenceDrawer.displayName = 'IntelligenceDrawer';

const MatrixBlock = memo(({ dimension, onClick }: { dimension: StrategicDimension, onClick: () => void }) => {
    const TrendIcon = dimension.momentum === 'up' ? ArrowUp : dimension.momentum === 'down' ? TrendingDownIcon : ArrowRight;

    return (
        <Card 
            className="bg-card/50 border border-border hover:border-primary/50 transition-colors cursor-pointer"
            onClick={onClick}
        >
            <CardHeader className="pb-2">
                <CardTitle className="text-base text-muted-foreground font-medium flex justify-between items-center">
                    <span>{dimension.name}</span>
                    <TrendIcon className="h-4 w-4" />
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-5xl font-bold font-mono text-primary">{dimension.score}</p>
                 <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>{dimension.percentile}th percentile</span>
                    <span>Gap: <span className="text-destructive font-semibold">-{dimension.gap}</span></span>
                </div>
            </CardContent>
        </Card>
    );
});
MatrixBlock.displayName = 'MatrixBlock';


export const StrategicIntelligenceMatrix = memo(function StrategicIntelligenceMatrix({ matrix, isLoading }: { matrix: StrategicIntelligenceMatrix | undefined, isLoading: boolean }) {
    const [selectedDimension, setSelectedDimension] = useState<StrategicDimension | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const handleBlockClick = (dimension: StrategicDimension) => {
        setSelectedDimension(dimension);
        setIsDrawerOpen(true);
    };

    if (isLoading || !matrix) {
        // You can add a sophisticated loader here if needed, but for now, we show a simplified grid
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array(6).fill(0).map((_, i) => (
                    <Card key={i} className="h-[150px] bg-card/50 animate-pulse" />
                ))}
            </div>
        );
    }
    
    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <MatrixBlock dimension={matrix.cognitiveRigor} onClick={() => handleBlockClick(matrix.cognitiveRigor)} />
                <MatrixBlock dimension={matrix.impactQuantification} onClick={() => handleBlockClick(matrix.impactQuantification)} />
                <MatrixBlock dimension={matrix.narrativeCoherence} onClick={() => handleBlockClick(matrix.narrativeCoherence)} />
                <MatrixBlock dimension={matrix.competitiveDifferentiation} onClick={() => handleBlockClick(matrix.competitiveDifferentiation)} />
                <MatrixBlock dimension={matrix.institutionalFit} onClick={() => handleBlockClick(matrix.institutionalFit)} />
                <MatrixBlock dimension={matrix.momentumVector} onClick={() => handleBlockClick(matrix.momentumVector)} />
            </div>
            <IntelligenceDrawer dimension={selectedDimension} isOpen={isDrawerOpen} onOpenChange={setIsDrawerOpen} />
        </>
    );
});
