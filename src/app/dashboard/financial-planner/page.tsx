
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Landmark, Briefcase, Loader2 } from "lucide-react";
import { CollegeFinancePlanner } from '@/components/dashboard/college-finance-planner';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { CollegeApplication, University } from '@/lib/types';
import { universities } from '@/lib/university-data';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';


export type PlannerInputs = {
    gpa: number;
    incomeBracket: 'low' | 'medium' | 'high';
    familyContribution: number; // In INR
    accommodation: 'onCampus' | 'offCampusShared';
};

export default function FinancialPlannerPage() {
    const [inputs, setInputs] = useState<PlannerInputs>({
        gpa: 3.5,
        incomeBracket: 'medium',
        familyContribution: 500000,
        accommodation: 'onCampus'
    });
    
    const { user } = useUser();
    const firestore = useFirestore();
    const applicationsCollectionRef = useMemoFirebase(() => user ? collection(firestore, 'students', user.uid, 'applicationPlans') : null, [user, firestore]);
    const { data: applications, isLoading: areAppsLoading } = useCollection<CollegeApplication>(applicationsCollectionRef);

    const trackedUniversities = useMemo(() => {
        if (!applications) return [];
        return applications
            .map(app => universities.find(u => u.id === app.id))
            .filter((u): u is University => !!u);
    }, [applications]);
    
    if (areAppsLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">College Finance Planner</h1>
            </div>
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-3">
                         <Landmark className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle className="section-title">Your Financial Profile</CardTitle>
                            <CardDescription>
                               Adjust these inputs to simulate different scenarios. The planners below will update in real-time.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-2">
                        <Label>Income Bracket</Label>
                         <Select value={inputs.incomeBracket} onValueChange={(v: PlannerInputs['incomeBracket']) => setInputs(p => ({...p, incomeBracket: v}))}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="low">Low (e.g., &lt; ₹10 Lakh)</SelectItem>
                                <SelectItem value="medium">Medium (e.g., ₹10-40 Lakh)</SelectItem>
                                <SelectItem value="high">High (e.g., &gt; ₹40 Lakh)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label>Accommodation Preference</Label>
                         <ToggleGroup type="single" value={inputs.accommodation} onValueChange={(v: PlannerInputs['accommodation']) => { if(v) setInputs(p => ({...p, accommodation:v}))}} className="w-full justify-start">
                            <ToggleGroupItem value="onCampus">On-Campus</ToggleGroupItem>
                            <ToggleGroupItem value="offCampusShared">Off-Campus</ToggleGroupItem>
                        </ToggleGroup>
                    </div>
                    <div className="space-y-2">
                        <Label>Est. Family Contribution (Annual, ₹)</Label>
                        <Input type="number" value={inputs.familyContribution} onChange={e => setInputs(p => ({...p, familyContribution: Number(e.target.value)}))} />
                    </div>
                     <div className="space-y-2">
                        <Label>Your GPA (4.0 Scale)</Label>
                        <Input type="number" step="0.1" value={inputs.gpa} onChange={e => setInputs(p => ({...p, gpa: Number(e.target.value)}))} />
                    </div>
                </CardContent>
            </Card>

             {trackedUniversities.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                    {trackedUniversities.map(uni => (
                        <CollegeFinancePlanner key={uni.id} university={uni} inputs={inputs} />
                    ))}
                </div>
            ) : (
                <Card className="text-center py-16 border-dashed">
                    <CardContent className="flex flex-col items-center gap-4">
                        <Briefcase className="h-12 w-12 text-muted-foreground" />
                        <h3 className="font-headline text-xl font-semibold">Start by Tracking Universities</h3>
                        <p className="text-muted-foreground max-w-md">To use the financial planner, add some colleges to your application list on the dashboard.</p>
                        <Button asChild>
                            <a href="/dashboard">Go to Dashboard</a>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
