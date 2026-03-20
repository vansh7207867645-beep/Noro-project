

"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, ThumbsDown, Lightbulb, GitBranch, Trophy, Briefcase, Brain, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { suggestions as allSuggestions } from '@/lib/suggestions-data';
import type { Suggestion, Student, Task, NoroPillars, TaskCategory } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { doc, collection } from 'firebase/firestore';


const GAP_ICONS: Record<string, React.ReactNode> = {
    'Research': <GitBranch className="h-4 w-4" />,
    'Leadership': <Trophy className="h-4 w-4" />,
    'Community Impact': <Briefcase className="h-4 w-4" />,
    'Academic Distinction': <Brain className="h-4 w-4" />
};

const pillarToGapMap: { [key in keyof NoroPillars]?: Suggestion['gap'] } = {
    intellectualArchitecture: 'Research',
    leadershipCentrality: 'Leadership',
    initiativeDensity: 'Community Impact',
    academicDepth: 'Academic Distinction',
};

const gapToCategoryMap: Record<Suggestion['gap'], TaskCategory> = {
    'Research': 'Intellectual Depth',
    'Leadership': 'Extracurriculars',
    'Community Impact': 'Extracurriculars',
    'Academic Distinction': 'Academics'
};


export default function SuggestionsPage() {
    const { toast } = useToast();
    const [suggestions, setSuggestions] = useState(allSuggestions);
    const { user } = useUser();
    const firestore = useFirestore();
    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const tasksCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'tasks') : null), [user, firestore]);

    const handleAction = useCallback((suggestion: Suggestion, action: 'add' | 'dismiss') => {
        if (action === 'dismiss') {
            setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
            toast({
                title: `Suggestion Hidden`,
                description: `'${suggestion.title}' won't be shown again.`,
            });
        } else {
            if (!tasksCollectionRef || !student) return;

            const taskCategory = gapToCategoryMap[suggestion.gap] || 'Other';
            
            const newTask: Omit<Task, 'id' | 'isGenerated'> = {
                title: suggestion.title,
                description: suggestion.description,
                category: taskCategory,
                status: 'ToDo',
                progress: 0,
                grade: student.grade, // Assign to student's current grade
            };

            addDocumentNonBlocking(tasksCollectionRef, newTask);

            // Optimistically remove the suggestion from the UI
            setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));

            toast({
                title: `Added to Roadmap!`,
                description: `'${suggestion.title}' is now part of your plan.`,
            });
        }
    }, [tasksCollectionRef, toast, student]);
    
    // New, more sophisticated sorting logic
    const filteredSuggestions = useMemo(() => {
        if (!student) return []; // Return empty if no student data

        // 1. Identify weakest pillars
        const pillars = student.noroPillars;
        let weakestPillars: Suggestion['gap'][] = [];
        if (pillars) {
            weakestPillars = Object.entries(pillars)
                .sort(([, scoreA], [, scoreB]) => scoreA - scoreB)
                .slice(0, 3) // Get top 3 weakest
                .map(([pillarName]) => pillarToGapMap[pillarName as keyof NoroPillars])
                .filter((gap): gap is Suggestion['gap'] => !!gap);
        }

        // 2. Score and sort suggestions
        return [...suggestions]
            .map(suggestion => {
                let score = 0;
                // Boost for addressing a weak pillar
                if (weakestPillars.includes(suggestion.gap)) {
                    score += 10;
                }
                // Boost for career alignment
                if (student.careerAspirations?.some(career => suggestion.careers.includes(career))) {
                    score += 8;
                }
                // Boost for impact
                if (suggestion.tier === 'High Impact') score += 5;
                if (suggestion.tier === 'Medium Impact') score += 2;
                
                return { ...suggestion, score };
            })
            .sort((a, b) => b.score - a.score);

    }, [student, suggestions]);


    if (isStudentLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Opportunity Engine</h1>
            </div>
            <Card>
                <CardHeader>
                     <div className="flex items-center gap-3">
                         <Lightbulb className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle className="section-title">Curated Opportunities</CardTitle>
                            <CardDescription>
                                AI-powered suggestions ranked by Strategic Impact Potential, tailored to fill gaps in your profile.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredSuggestions.map((suggestion) => (
                        <Card key={suggestion.id} className="flex flex-col bg-muted/50 hover:border-primary/50 transition-colors">
                            <CardHeader>
                                <CardTitle className="text-lg font-headline">{suggestion.title}</CardTitle>
                                <div className="flex flex-wrap gap-2 pt-2">
                                     <Badge variant="secondary">{suggestion.tier}</Badge>
                                     <Badge variant="outline" className="flex items-center gap-1.5">
                                         {GAP_ICONS[suggestion.gap] || <GitBranch className="h-4 w-4" />}
                                        Closes {suggestion.gap} Gap
                                     </Badge>
                                      <Badge variant="destructive">High Strategic Value</Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                            </CardContent>
                            <CardFooter className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleAction(suggestion, 'dismiss')}>
                                    <ThumbsDown className="h-4 w-4 text-muted-foreground" />
                                </Button>
                                <Button size="sm" onClick={() => handleAction(suggestion, 'add')}>
                                    <Check className="h-4 w-4 mr-2" /> Add to Roadmap
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </CardContent>
            </Card>
        </>
    );
}
