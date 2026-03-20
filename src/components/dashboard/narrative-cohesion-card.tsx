"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Link2, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";
import { Progress } from "../ui/progress";
import type { Student } from "@/lib/types";
import { narrativeCohesion, NarrativeCohesionOutput } from '@/ai/flows/narrative-cohesion';

export const NarrativeCohesionCard = React.memo(function NarrativeCohesionCard({ student }: { student: Student | null }) {
    const [result, setResult] = useState<NarrativeCohesionOutput | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Memoize the inputs to the AI flow to prevent unnecessary calls
    const aiInput = useMemo(() => {
        if (!student) return null;

        const intendedMajor = student.careerAspirations?.[0] || student.academicInterests || '';
        const ecCategories = student.extracurriculars ? [...new Set(Object.values(student.extracurriculars).flat().map(ec => ec.domain).filter((d): d is string => !!d))] : [];
        
        let strongestSubjects: string[] = [];
        if (student.grades) {
             const allSubjects = Object.values(student.grades).flatMap(g => g?.subjects || []);
             allSubjects.sort((a, b) => (b.score / b.maxScore) - (a.score / a.maxScore));
             strongestSubjects = allSubjects.slice(0, 5).map(s => s.name);
        }

        if (!intendedMajor || ecCategories.length === 0 || strongestSubjects.length === 0) {
            return null;
        }

        return {
            intendedMajor,
            ecCategories,
            subjects: strongestSubjects
        };
    }, [student]);

    useEffect(() => {
        if (!aiInput) {
            setIsLoading(false);
            setResult({ alignmentScore: 20, reasoning: "Add career aspirations, ECs, and grades to get an analysis."});
            return;
        }

        let isCancelled = false;
        const getCohesion = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await narrativeCohesion(aiInput);
                if (!isCancelled) {
                    setResult(res);
                }
            } catch (e) {
                console.error("Narrative Cohesion AI Error:", e);
                if (!isCancelled) {
                    setError("Could not analyze narrative cohesion.");
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        getCohesion();

        return () => {
            isCancelled = true;
        };
    }, [aiInput]);

    const score = result?.alignmentScore ?? 0;
    const reasoning = result?.reasoning ?? (isLoading ? 'Analyzing...' : error ? error : 'Awaiting profile data...');

    const getRating = () => {
        if (score > 85) return 'Highly Consistent';
        if (score > 70) return 'Strongly Consistent';
        if (score > 50) return 'Moderately Consistent';
        return 'Inconsistent';
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Link2 className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">Narrative Cohesion</CardTitle>
                </div>
                <CardDescription>
                    AI analysis of your application's core themes across essays and activities.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                 <div className="flex justify-between items-baseline">
                    <p className="font-medium text-sm">Coherence Score</p>
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <p className="font-bold text-primary text-lg">{score}</p>}
                </div>
                 <Progress value={score} className="h-2" />
                 <div className="flex items-start gap-2 text-xs text-muted-foreground pt-1">
                     {isLoading ? <Sparkles className="h-4 w-4 text-primary animate-pulse shrink-0" /> : error ? <AlertCircle className="h-4 w-4 text-destructive shrink-0"/> : <Sparkles className="h-4 w-4 text-primary shrink-0" />}
                     <p>{reasoning}</p>
                 </div>
                 
            </CardContent>
            <CardFooter>
                 <Button className="w-full" variant="secondary" asChild>
                    <Link href="/dashboard/career-explorer">Refine Career Alignment</Link>
                </Button>
            </CardFooter>
        </Card>
    );
});
