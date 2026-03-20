
"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { doc } from 'firebase/firestore';
import { BragSheet } from '@/components/dashboard/brag-sheet';
import type { Student, EC, Award, Skill, Insight } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Download, PlusCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AddECForm = dynamic(() => import('@/components/dashboard/add-ec-form').then(mod => mod.AddECForm), {
    loading: () => <Skeleton className="h-96 w-full" />,
    ssr: false,
});

export default function BragSheetPage() {
    const [openEcDialog, setOpenEcDialog] = useState(false);
    const [currentGrade, setCurrentGrade] = useState("11");

    const { user } = useUser();
    const firestore = useFirestore();
    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const updateStudentProfile = useCallback((updatedData: Partial<Student>) => {
        if (studentDocRef) {
            updateDocumentNonBlocking(studentDocRef, updatedData);
        }
    }, [studentDocRef]);

    const handleAddEC = useCallback((grade: string) => (ec: Omit<EC, 'id' | 'boost'>) => {
        if (!student) return;
        const newEc: EC = { ...ec, id: `ec-${Date.now()}`, grade: parseInt(grade) };
        const updatedStudentEcs = {
            ...student.extracurriculars,
            [grade]: [...(student.extracurriculars[grade] || []), newEc],
        };
        updateStudentProfile({ extracurriculars: updatedStudentEcs });
        setOpenEcDialog(false);
    }, [student, updateStudentProfile]);

    const handleAddAward = useCallback((title: string) => {
        if (!student) return;
        const newAward: Award = { id: `award-${Date.now()}`, title };
        updateStudentProfile({ awards: [...(student.awards || []), newAward] });
    }, [student, updateStudentProfile]);

    const handleAddSkill = useCallback((title: string) => {
        if (!student) return;
        const newSkill: Skill = { id: `skill-${Date.now()}`, title };
        updateStudentProfile({ skills: [...(student.skills || []), newSkill] });
    }, [student, updateStudentProfile]);

    const handleAddInsight = useCallback((text: string) => {
        if (!student) return;
        const newInsight: Insight = { id: `insight-${Date.now()}`, text };
        updateStudentProfile({ insights: [...(student.insights || []), newInsight] });
    }, [student, updateStudentProfile]);

    const handlePrint = () => {
        window.print();
    };

    const allEcs = useMemo(() => {
        if (!student?.extracurriculars) return [];
        return Object.entries(student.extracurriculars).flatMap(([grade, activities]) =>
            activities.map(ec => ({ ...ec, grade }))
        );
    }, [student]);

    if (isStudentLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    if (!student) {
        return <div>Loading profile...</div>;
    }

    return (
        <>
            <div className="flex items-center mb-4 no-print">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">My Brag Sheet</h1>
                <div className="ml-auto flex items-center gap-2">
                     <Dialog open={openEcDialog} onOpenChange={setOpenEcDialog}>
                        <DialogTrigger asChild>
                            <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add Activity</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Extracurricular</DialogTitle>
                            </DialogHeader>
                             <div className="space-y-2 mb-4">
                                <Label>Select grade to add activity to:</Label>
                                <Select value={currentGrade} onValueChange={setCurrentGrade}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="8">8th Grade</SelectItem>
                                        <SelectItem value="9">9th Grade</SelectItem>
                                        <SelectItem value="10">10th Grade</SelectItem>
                                        <SelectItem value="11">11th Grade</SelectItem>
                                        <SelectItem value="12">12th Grade</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <AddECForm onAdd={handleAddEC(currentGrade)} setOpen={setOpenEcDialog} initialData={undefined} />
                        </DialogContent>
                    </Dialog>
                    <Button onClick={handlePrint}>
                        <Download className="mr-2 h-4 w-4"/>
                        Export as PDF
                    </Button>
                </div>
            </div>
            <div id="brag-sheet-print-area">
                <BragSheet 
                    student={student} 
                    ecs={allEcs}
                    onAddAward={handleAddAward}
                    onAddSkill={handleAddSkill}
                    onAddInsight={handleAddInsight}
                />
            </div>
        </>
    );
}
