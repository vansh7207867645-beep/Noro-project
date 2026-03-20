
"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Briefcase, TrendingUp, CircleDollarSign, Target, University, BookOpen, Building, Brain, PlusCircle, Gauge, ShieldCheck, ChevronsUpDown, CheckCircle, Lightbulb, Loader2 } from 'lucide-react';
import { CAREER_DATA } from '@/lib/career-data';
import type { Student, CareerInfo, EC, SuggestedEC } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';


// Mock AI function to simulate analysis
const analyzeECAlignment = (ecs: string, career: string) => {
    const insights = [];
    if (!ecs || ecs.trim() === "") {
        insights.push(`Your extracurricular list is currently empty. Add activities from the "Extracurriculars" page to see how they align with a career as a ${career}.`);
        return insights;
    }
    
    if (ecs.toLowerCase().includes('robotics') && career === 'Software Engineer') {
        insights.push("Your robotics club experience is highly relevant for a software engineering path, showcasing technical skills and teamwork.");
    }
    if (ecs.toLowerCase().includes('coding') && (career === 'Software Engineer' || career === 'Data Scientist')) {
        insights.push("Your participation in a coding club is a strong asset, demonstrating a foundational interest in programming.");
    }
    if (ecs.toLowerCase().includes('debate') && (career === 'Investment Banker' || career === 'Management Consultant')) {
        insights.push("Debate club hones your critical thinking and communication skills, which are crucial in consulting and finance.");
    }
     if (ecs.toLowerCase().includes('volunteer') && career === 'Doctor (Physician)') {
        insights.push("Volunteering, especially in a healthcare setting, shows compassion and commitment—key traits for a future physician.");
    }
    if (insights.length === 0) {
        insights.push("Consider adding some activities more directly related to this career to strengthen your profile.");
    }
    return insights;
};

const CareerDetailView = ({ careerInfo, student, onUpdateStudent }: { careerInfo: CareerInfo, student: Student, onUpdateStudent: (data: Partial<Student>) => void }) => {
    const { toast } = useToast();

    const handleAddToMyList = (activity: SuggestedEC) => {
        const newEc: EC = {
            id: `ec-${Date.now()}`,
            title: activity.title,
            description: activity.description,
            tier: activity.tier === 'High Impact' ? 'Tier 1' : activity.tier === 'Medium Impact' ? 'Tier 2' : 'Tier 3',
        };
        
        const studentGrade = String(student.grade);
        const updatedEcs = {
            ...student.extracurriculars,
            [studentGrade]: [...(student.extracurriculars[studentGrade] || []), newEc],
        };
        
        onUpdateStudent({ extracurriculars: updatedEcs });

        toast({
            title: "Activity Added",
            description: `"${activity.title}" has been added to your ${student.grade}th grade EC list.`,
        });
    }


    const getBadgeVariant = (level: 'Low' | 'Medium' | 'High') => {
        if (level === 'Low') return 'default';
        if (level === 'Medium') return 'secondary';
        return 'destructive';
    }
    
    const ecString = useMemo(() => student.extracurriculars ? Object.values(student.extracurriculars).flat().map(ec => ec.title).join(', ') : "", [student.extracurriculars]);
    const alignmentInsights = useMemo(() => analyzeECAlignment(ecString, careerInfo.title), [ecString, careerInfo.title]);

    return (
        <div className="grid gap-6 lg:grid-cols-3 mt-4">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Career Overview</CardTitle>
                        <CardDescription>{careerInfo.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 lg:grid-cols-2 gap-4">
                        <div className="p-4 rounded-lg bg-muted/50 border space-y-2">
                             <h4 className="font-semibold text-sm text-muted-foreground">Future Relevance</h4>
                             <p className="text-sm">{careerInfo.relevance}</p>
                        </div>
                         <div className="p-4 rounded-lg bg-muted/50 border space-y-2">
                             <h4 className="font-semibold text-sm text-muted-foreground">Quality of Life</h4>
                             <p className="text-sm">{careerInfo.qualityOfLife}</p>
                        </div>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Career Trajectory</CardTitle>
                        <CardDescription>Metrics on job growth, salary, and return on educational investment.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <TrendingUp className="h-8 w-8 mx-auto text-primary mb-2" />
                            <h4 className="font-semibold text-sm">Job Growth (10yr)</h4>
                            <p className="text-lg font-bold text-primary">{careerInfo.jobGrowth}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <CircleDollarSign className="h-8 w-8 mx-auto text-primary mb-2" />
                            <h4 className="font-semibold text-sm">Avg. Entry Salary</h4>
                            <p className="text-lg font-bold text-primary">{careerInfo.avgSalary.split(',')[0]}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <Target className="h-8 w-8 mx-auto text-primary mb-2" />
                            <h4 className="font-semibold text-sm">Typical ROI</h4>
                            <p className="text-sm text-muted-foreground">{careerInfo.roi}</p>
                        </div>
                         <div className="p-3 rounded-lg bg-muted/50 border">
                            <Gauge className="h-8 w-8 mx-auto text-primary mb-2" />
                            <h4 className="font-semibold text-sm">Competition</h4>
                            <Badge variant={getBadgeVariant(careerInfo.competitionLevel)}>{careerInfo.competitionLevel}</Badge>
                        </div>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Top University Programs</CardTitle>
                        <CardDescription>A curated list of renowned universities and programs to consider for a career in {careerInfo.title}.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead><University className="inline-block h-4 w-4 mr-2"/>University</TableHead>
                                    <TableHead><BookOpen className="inline-block h-4 w-4 mr-2"/>Program/Major</TableHead>
                                    <TableHead><ShieldCheck className="inline-block h-4 w-4 mr-2"/>Acceptance</TableHead>
                                    <TableHead>Key Admission Requirements</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {careerInfo.universities.map((uni, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{uni.name}</TableCell>
                                        <TableCell>{uni.program}</TableCell>
                                        <TableCell>
                                            <Badge variant={uni.acceptanceRate.includes('<') ? 'destructive' : 'secondary'}>{uni.acceptanceRate}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {uni.requirements.map(req => <Badge key={req} variant="outline" className="text-xs">{req}</Badge>)}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline flex items-center gap-2"><Lightbulb className="text-primary"/>Profile Alignment</CardTitle>
                        <CardDescription>How your current activities align with a path towards {careerInfo.title}.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {alignmentInsights.map((insight, index) => (
                             <div key={index} className="flex items-start gap-3 text-sm p-3 rounded-md bg-primary/5 border border-primary/20">
                                <CheckCircle className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                                <p className="text-primary/90">{insight}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Suggested Extracurriculars</CardTitle>
                        <CardDescription>Activities that will strengthen your profile for this career path.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                       {careerInfo.suggestedECs.map(ec => (
                           <div key={ec.title} className="p-3 rounded-lg border bg-muted/50">
                               <div className="flex justify-between items-start">
                                   <div>
                                        <Badge variant={ec.tier === 'High Impact' ? 'default' : 'secondary'} className="mb-1">{ec.tier}</Badge>
                                        <h5 className="font-semibold">{ec.title}</h5>
                                        <p className="text-xs text-muted-foreground mt-1">{ec.description}</p>
                                   </div>
                                   <Button size="icon" variant="ghost" onClick={() => handleAddToMyList(ec)}>
                                       <PlusCircle className="h-5 w-5 text-primary" />
                                   </Button>
                               </div>
                           </div>
                       ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default function CareerExplorerPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const updateStudentProfile = useCallback((updatedData: Partial<Student>) => {
        if (studentDocRef) {
            updateDocumentNonBlocking(studentDocRef, updatedData);
        }
    }, [studentDocRef]);
    
    const careerInfos = useMemo(() => {
        if (!student?.careerAspirations) return [];
        return student.careerAspirations
            .map(careerName => CAREER_DATA[careerName])
            .filter(Boolean); // Filter out any undefined results
    }, [student]);

    if (isStudentLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!student) {
        return <div>Loading...</div>;
    }

    if (careerInfos.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 rounded-lg border border-dashed">
                <Briefcase className="h-16 w-16 text-muted-foreground mb-4"/>
                <h2 className="text-2xl font-bold font-headline">Explore Your Future Career</h2>
                <p className="text-muted-foreground max-w-md mt-2">
                    To get personalized insights and explore career paths, please select one or more career aspirations in your profile.
                </p>
                 <Button className="mt-4" asChild>
                    <a href="/dashboard/student-profile">Go to Profile</a>
                </Button>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
             <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Career Explorer</h1>
            </div>
            
            <Accordion type="single" collapsible defaultValue={careerInfos.length > 0 ? careerInfos[0].title : undefined} className="w-full space-y-4">
                {careerInfos.map((careerInfo) => (
                    <Card key={careerInfo.title}>
                        <AccordionItem value={careerInfo.title} className="border-0">
                             <AccordionTrigger className="p-6 hover:no-underline">
                                <div className="flex items-center gap-4">
                                     <div className="p-3 bg-primary/10 rounded-lg text-primary">
                                        <Briefcase className="h-6 w-6"/>
                                     </div>
                                     <div>
                                        <h2 className="text-xl text-left font-headline font-semibold">{careerInfo.title}</h2>
                                        <p className="text-sm text-left text-muted-foreground">Click to expand and see details</p>
                                     </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="p-6 pt-0">
                                <CareerDetailView careerInfo={careerInfo} student={student} onUpdateStudent={updateStudentProfile} />
                            </AccordionContent>
                        </AccordionItem>
                    </Card>
                ))}
            </Accordion>
        </div>
    );
}
