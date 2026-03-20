
"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { doc, collection } from 'firebase/firestore';
import { ScholarshipCard } from '@/components/dashboard/scholarship-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Scholarship, Student, StudentScholarship } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { Loader2, Star } from 'lucide-react';
import { calculateOverallGpa } from '@/lib/academics';


const MOCK_SCHOLARSHIPS: Scholarship[] = [
    { id: 's1', title: 'Future Leaders in STEM Scholarship', provider: 'Tech Innovations Inc.', amount: 835000, deadline: '2024-12-01', description: 'For students pursuing a degree in a STEM field with demonstrated leadership potential.', eligibility: ['STEM Major', 'GPA 3.5+'] },
    { id: 's2', title: 'Community Builder Grant', provider: 'Local Foundation', amount: 417500, deadline: '2025-01-15', description: 'Awarded to students who have made a significant impact in their local community through volunteer work.', eligibility: ['Volunteer Experience', 'All Majors'] },
    { id: 's3', title: 'Creative Minds Art Prize', provider: 'Arts Council', amount: 626250, deadline: '2024-11-20', description: 'A prize for exceptional talent in visual arts. Portfolio submission required.', eligibility: ['Art Major', 'Portfolio'] },
    { id: 's4', title: 'National Merit Scholarship', provider: 'NMSC', amount: 208750, deadline: '2024-10-15', description: 'Recognizes outstanding academic ability and potential for success in rigorous college studies.', eligibility: ['High Test Scores']},
    { id: 's5', title: 'Aspiring Entrepreneurs Business Grant', provider: 'Global Biz Network', amount: 1252500, deadline: '2025-03-01', description: 'For students with a passion for business and a compelling startup idea.', eligibility: ['Business Plan', 'All Majors'] },
    { id: 's6', title: 'Humanities Scholars Award', provider: 'The History Guild', amount: 250500, deadline: '2025-02-10', description: 'For students who excel in history, literature, or philosophy.', eligibility: ['Humanities Major', 'Essay Required'] },
    { id: 's7', title: 'Medical Futures Scholarship', provider: 'Future Docs of America', amount: 2087500, deadline: '2025-04-15', description: 'Supports students planning to pursue a career in medicine.', eligibility: ['Pre-Med Track', 'Volunteer at Hospital'] },
];

export default function ScholarshipsPage() {
    const { toast } = useToast();
    
    const { user } = useUser();
    const firestore = useFirestore();
    
    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: studentProfile, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const trackedScholarshipsRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'studentScholarships') : null), [user, firestore]);
    const { data: trackedScholarshipsData, isLoading: areTrackedLoading } = useCollection<StudentScholarship>(trackedScholarshipsRef);

    const handleTrackScholarship = useCallback((scholarship: Scholarship) => {
        if (!user || !firestore) return;
        if (trackedScholarshipsData?.some(s => s.scholarshipId === scholarship.id)) {
             toast({
                variant: "destructive",
                title: "Already Tracked",
                description: `You are already tracking "${scholarship.title}".`,
            });
            return;
        }

        const newTrackedScholarship: StudentScholarship = { 
            studentId: user.uid,
            scholarshipId: scholarship.id,
            savedAt: new Date().toISOString(),
            status: 'Not Started',
            progress: 0,
        };

        const trackedDocRef = doc(firestore, 'students', user.uid, 'studentScholarships', scholarship.id);
        setDocumentNonBlocking(trackedDocRef, newTrackedScholarship, {});
        
        toast({
            title: "Scholarship Tracked",
            description: `"${scholarship.title}" has been added to your tracker.`,
        });
    }, [user, firestore, trackedScholarshipsData, toast]);

    const trackedScholarships = useMemo(() => {
        if (!trackedScholarshipsData) return [];
        return trackedScholarshipsData.map(tracked => {
            const original = MOCK_SCHOLARSHIPS.find(s => s.id === tracked.scholarshipId);
            return {
                ...original,
                ...tracked,
                id: tracked.scholarshipId,
            } as Scholarship
        }).filter(s => s.title); // Filter out any that weren't found in MOCK
    }, [trackedScholarshipsData]);
    
    const studentGpa = useMemo(() => calculateOverallGpa(studentProfile?.grades), [studentProfile]);

    const recommendedScholarships = useMemo(() => {
        if (!studentProfile || !studentGpa) return [];

        const studentInterests = [...(studentProfile.careerAspirations || []), ...(studentProfile.interests || [])].map(i => i.toLowerCase());

        const parseGpaRequirement = (eligibility: string[]): number | null => {
            const gpaReq = eligibility.find(e => e.toLowerCase().includes('gpa'));
            if (!gpaReq) return null;
            const match = gpaReq.match(/[\d.]+/);
            return match ? parseFloat(match[0]) : null;
        };

        return MOCK_SCHOLARSHIPS.filter(scholarship => {
            const requiredGpa = parseGpaRequirement(scholarship.eligibility);
            if (requiredGpa && studentGpa < requiredGpa) {
                return false;
            }

            const eligibilityString = scholarship.eligibility.join(' ').toLowerCase();
            const hasInterestMatch = studentInterests.some(interest => eligibilityString.includes(interest)) || eligibilityString.includes('all majors');
            
            if (!hasInterestMatch) {
                const descriptionString = scholarship.description.toLowerCase();
                 if (!studentInterests.some(interest => descriptionString.includes(interest))) {
                     return false;
                 }
            }
            
            return true;
        });

    }, [studentProfile, studentGpa]);

    if (isStudentLoading || areTrackedLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    if (!studentProfile) return <div>Loading profile...</div>;

    return (
        <Tabs defaultValue="recommended" className="flex flex-col gap-4 h-full">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Scholarships</h1>
                <div className="ml-auto">
                    <TabsList>
                        <TabsTrigger value="recommended">Recommended</TabsTrigger>
                        <TabsTrigger value="all">All Scholarships</TabsTrigger>
                        <TabsTrigger value="tracker">Tracker</TabsTrigger>
                    </TabsList>
                </div>
            </div>
            
            <TabsContent value="recommended" className="flex-grow">
                 <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Recommended For You</CardTitle>
                        <CardDescription>Scholarships filtered based on your academic profile and career interests.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                       {recommendedScholarships.length > 0 ? recommendedScholarships.map((scholarship) => (
                            <ScholarshipCard key={scholarship.id} scholarship={scholarship} studentProfile={studentProfile} onTrack={handleTrackScholarship} isRecommended />
                        )) : (
                             <div className="col-span-full text-center text-muted-foreground py-12">
                                <p>No specific recommendations right now.</p>
                                <p className="text-sm">Complete your profile or explore all scholarships.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="all" className="flex-grow">
                 <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Scholarship Finder</CardTitle>
                        <CardDescription>Discover personalized scholarship opportunities. Use the AI-powered "Check Fit" to see your match score.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {MOCK_SCHOLARSHIPS.map((scholarship) => (
                            <ScholarshipCard key={scholarship.id} scholarship={scholarship} studentProfile={studentProfile} onTrack={handleTrackScholarship} />
                        ))}
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="tracker" className="flex-grow">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Scholarship Progress Tracker</CardTitle>
                        <CardDescription>Keep track of all your applications in one place.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {trackedScholarships.length > 0 ? trackedScholarships.map((scholarship) => (
                            <ScholarshipCard key={scholarship.id} scholarship={scholarship} studentProfile={studentProfile} onTrack={handleTrackScholarship} />
                        )) : (
                            <div className="col-span-full text-center text-muted-foreground py-12">
                                <p>You are not tracking any scholarships yet.</p>
                                <p className="text-sm">Use the "Finder" tab to discover and track opportunities.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}
