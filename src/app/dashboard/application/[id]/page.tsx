
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { FileUp, Sparkles, BookOpen, PlusCircle, Trash2, Check, Loader2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import type { CollegeApplication, University, EC, Student } from '@/lib/types';
import { universities } from '@/lib/university-data';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { getEssayFeedback, type EssayFeedbackOutput } from '@/ai/flows/essay-feedback';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDebounce } from '@/hooks/use-debounce';

const SelectECsDialog = dynamic(() => import('@/components/dashboard/select-ecs-dialog').then(mod => mod.SelectECsDialog), {
    ssr: false,
});


export default function ApplicationDetailPage({ params }: { params: { id: string } }) {
    const [university, setUniversity] = useState<University | null>(null);
    const { toast } = useToast();
    const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
    const [essayFeedback, setEssayFeedback] = useState<EssayFeedbackOutput | null>(null);
    const [isEcDialogOpen, setIsEcDialogOpen] = useState(false);
    
    const { user } = useUser();
    const firestore = useFirestore();

    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: studentLoading } = useDoc<Student>(studentDocRef);

    const applicationDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid, 'applicationPlans', params.id) : null), [user, firestore, params.id]);
    const { data: application, isLoading: appLoading } = useDoc<CollegeApplication>(applicationDocRef);

    const [essayContent, setEssayContent] = useState('');
    const debouncedEssay = useDebounce(essayContent, 500);

    // This effect initializes the local state from Firestore ONE TIME.
    // It runs when the application data becomes available.
    useEffect(() => {
        if (application) {
            setEssayContent(application.essay || '');
        }
    }, [application]);

    const saveApplicationUpdate = useCallback((update: Partial<CollegeApplication>) => {
        if (applicationDocRef) {
            updateDocumentNonBlocking(applicationDocRef, update);
        }
    }, [applicationDocRef]);
    
    // This effect handles SAVING the debounced content to Firestore.
    // It is now separated from the state initialization logic to prevent loops.
    useEffect(() => {
        // Only save if the application has loaded and the content is dirty.
        if (application && debouncedEssay !== application.essay) {
            saveApplicationUpdate({ essay: debouncedEssay });
        }
    }, [debouncedEssay, application, saveApplicationUpdate]);


    useEffect(() => {
        const foundUniversity = universities.find(u => u.id === params.id);
        if (foundUniversity) {
            setUniversity(foundUniversity);
            if (!appLoading && !application && applicationDocRef) {
                const newApp: CollegeApplication = {
                    id: params.id,
                    name: foundUniversity.name,
                    progress: 15,
                    status: 'In Progress',
                    selectedECIds: [],
                    essay: ''
                };
                setDocumentNonBlocking(applicationDocRef, newApp, {});
            }
        }
    }, [params.id, appLoading, application, applicationDocRef]);

    const allStudentEcs = useMemo(() => {
        if (!student?.extracurriculars) return [];
        return Object.entries(student.extracurriculars).flatMap(([grade, activities]) =>
            activities.map(ec => ({ ...ec, grade }))
        );
    }, [student]);
    
    const selectedEcs = useMemo(() => {
        if (!application?.selectedECIds) return [];
        return allStudentEcs.filter(ec => application.selectedECIds!.includes(ec.id));
    }, [application, allStudentEcs]);

    const handleSaveEcs = useCallback((ids: string[]) => {
        saveApplicationUpdate({ selectedECIds: ids });
        toast({
            title: "Extracurriculars Updated",
            description: `${ids.length} activities are now part of this application.`
        });
    }, [saveApplicationUpdate, toast]);
    
    const handleRemoveEc = useCallback((id: string) => {
         if (application && application.selectedECIds) {
            const newIds = application.selectedECIds.filter(ecId => ecId !== id);
            saveApplicationUpdate({ selectedECIds: newIds });
        }
    }, [application, saveApplicationUpdate]);

    const handleGetAIFeedback = useCallback(async () => {
        if (!essayContent || essayContent.length < 50) {
            toast({
                variant: "destructive",
                title: "Essay is too short",
                description: "Please write at least 50 characters to get useful feedback.",
            });
            return;
        }

        setIsFeedbackLoading(true);
        setEssayFeedback(null);

        try {
            const result = await getEssayFeedback({
                essay: essayContent,
                prompt: `Why ${university?.name}?`
            });
            setEssayFeedback(result);
            toast({
                title: "AI Feedback Received!",
                description: "Your essay analysis is ready."
            });
        } catch (error) {
            console.error("AI Feedback Error:", error);
            toast({
                variant: "destructive",
                title: "AI Feedback Failed",
                description: "Could not get feedback at this time. Please try again later."
            });
        } finally {
            setIsFeedbackLoading(false);
        }
    }, [essayContent, university?.name, toast]);

    const handleFeatureComingSoon = useCallback((featureName: string) => {
        toast({
            title: "Feature Coming Soon",
            description: `The "${featureName}" feature is currently in development.`,
        });
    }, [toast]);
    
    if (studentLoading || appLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!university || !application || !student) {
        return <div className="p-4 text-center">Application data could not be loaded. Please return to the dashboard and try again.</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <Link href="/dashboard" className="text-sm text-muted-foreground hover:underline">&larr; Back to Dashboard</Link>
                    <h1 className="text-2xl md:text-3xl font-headline font-bold">{university.name}</h1>
                    <p className="text-muted-foreground">Application Status: <Badge variant={application.status === 'Applied' ? 'default' : 'secondary'}>{application.status}</Badge></p>
                </div>
                 <div className="text-right">
                    <p className="text-sm text-muted-foreground">Overall Progress</p>
                    <p className="text-2xl font-bold text-primary">{application.progress}%</p>
                </div>
            </div>
            
            <Progress value={application.progress} />
            
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> Supplemental Essays</CardTitle>
                            <CardDescription>Draft and refine your college-specific essays here. Use the AI assistant for feedback.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Textarea
                                placeholder={`Why ${university.name}?`}
                                className="min-h-[200px]"
                                value={essayContent}
                                onChange={(e) => setEssayContent(e.target.value)}
                            />
                             {isFeedbackLoading && <div className="mt-4 flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> <p>AI is analyzing your essay...</p></div>}
                            {essayFeedback && (
                                <Alert className="mt-4 bg-primary/5 border-primary/20">
                                    <Sparkles className="h-4 w-4 !text-primary" />
                                    <AlertTitle className="text-primary font-headline flex justify-between items-center">
                                        <span>AI Feedback</span>
                                        <span className="font-bold">Score: {essayFeedback.score}/100</span>
                                    </AlertTitle>
                                    <AlertDescription className="text-primary/90 mt-2 space-y-1">
                                        {essayFeedback.feedback.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                        <CardFooter>
                            <Button variant="ghost" onClick={handleGetAIFeedback} disabled={isFeedbackLoading}>
                                {isFeedbackLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2"/>}
                                Get AI Feedback
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Extracurriculars for this Application</CardTitle>
                            <CardDescription>Select the top activities from your Brag Sheet that you want to highlight for {university.name}.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                           {selectedEcs.length > 0 ? selectedEcs.map(ec => (
                               <div key={ec.id} className="p-3 border rounded-lg bg-card/50 flex justify-between items-start">
                                   <div>
                                       <Badge variant={ec.tier === 'Tier 1' ? 'default' : ec.tier === 'Tier 2' ? 'secondary' : 'outline'} className="mb-1">{ec.tier}</Badge>
                                       <h4 className="font-semibold">{ec.title}</h4>
                                       <p className="text-sm text-muted-foreground mt-1">{ec.description}</p>
                                   </div>
                                    <Button variant="ghost" size="icon" onClick={() => handleRemoveEc(ec.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                               </div>
                           )) : (
                                <p className="text-sm text-center text-muted-foreground py-4">No activities added yet.</p>
                           )}
                        </CardContent>
                        <CardFooter>
                             <Dialog open={isEcDialogOpen} onOpenChange={setIsEcDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="secondary" className="w-full"><PlusCircle className="h-4 w-4 mr-2" /> Add from Brag Sheet</Button>
                                </DialogTrigger>
                                <SelectECsDialog
                                    allEcs={allStudentEcs}
                                    selectedIds={application.selectedECIds || []}
                                    onSave={handleSaveEcs}
                                />
                             </Dialog>
                        </CardFooter>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Document Manager</CardTitle>
                            <CardDescription>Upload and track required documents.</CardDescription>
                        </CardHeader>
                         <CardContent className="space-y-2">
                             {/* Mock content */}
                             <div className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                                 <span className="text-sm">High School Transcript</span>
                                 <Badge variant="default">Uploaded</Badge>
                             </div>
                              <div className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                                 <span className="text-sm">Teacher Recommendation</span>
                                 <Badge variant="secondary">Pending</Badge>
                             </div>
                         </CardContent>
                        <CardFooter>
                            <Button variant="outline" className="w-full" onClick={() => handleFeatureComingSoon('Document Upload')}><FileUp className="h-4 w-4 mr-2"/> Upload New Document</Button>
                        </CardFooter>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle>Updates from {university.name}</CardTitle>
                        </CardHeader>
                         <CardContent>
                            <p className="text-sm text-center text-muted-foreground py-6">No updates from the university yet.</p>
                         </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
