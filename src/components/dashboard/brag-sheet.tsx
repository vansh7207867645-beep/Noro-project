

"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Student, EC, Award, Skill, Insight, GradeHistory } from '@/lib/types';
import { Book, Brain, GraduationCap, Trophy, Heart, Briefcase, PlusCircle, Sparkles, FileText, BarChart3, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { calculateOverallGpa } from '@/lib/academics';

type BragSheetProps = {
    student: Student;
    ecs: (EC & { grade: string })[];
    onAddAward: (title: string) => void;
    onAddSkill: (title: string) => void;
    onAddInsight: (text: string) => void;
};


function Section({ title, icon, children, onAdd, description }: { title: string; icon: React.ReactNode; children: React.ReactNode; onAdd?: React.ReactNode, description?: string }) {
    return (
        <Card className="print-no-break print-card">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {icon}
                        <div>
                            <CardTitle className="font-headline">{title}</CardTitle>
                            {description && <CardDescription className="mt-1">{description}</CardDescription>}
                        </div>
                    </div>
                    <div className="no-print">{onAdd}</div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {children}
            </CardContent>
        </Card>
    );
}

function ECItem({ ec, grade }: { ec: EC; grade: string }) {
    return (
        <div className="p-3 border rounded-lg bg-card/50 print-no-break">
            <div className="flex justify-between items-start">
                <div>
                     <p className="text-xs text-muted-foreground">{grade}th Grade</p>
                    <h4 className="font-semibold">{ec.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{ec.description}</p>
                </div>
                 <Badge variant={ec.tier === 'Tier 1' ? 'default' : ec.tier === 'Tier 2' ? 'secondary' : 'outline'}>
                    {ec.tier}
                </Badge>
            </div>
             <div className="mt-3 flex justify-end no-print">
                <Button variant="ghost" size="sm">
                    <Sparkles className="h-3 w-3 mr-2" />
                    Tag for Essay
                </Button>
            </div>
        </div>
    );
}

const AddAwardForm = ({ setOpen, onAdd }: { setOpen: (open: boolean) => void, onAdd: (title: string) => void }) => {
    const [title, setTitle] = useState('');
    const handleSubmit = () => {
        if (title.trim()) {
            onAdd(title.trim());
            setOpen(false);
        }
    };
    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Log a new award or honor.</p>
            <div className="space-y-2">
                <Label htmlFor="award-title">Award Title</Label>
                <Input id="award-title" placeholder="e.g., National Merit Scholar" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <Button onClick={handleSubmit} className="w-full">Add Award</Button>
        </div>
    );
};

const AddSkillForm = ({ setOpen, onAdd }: { setOpen: (open: boolean) => void, onAdd: (title: string) => void }) => {
     const [title, setTitle] = useState('');
    const handleSubmit = () => {
        if (title.trim()) {
            onAdd(title.trim());
            setOpen(false);
        }
    };
    return (
     <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Add a new skill or certification.</p>
        <div className="space-y-2">
            <Label htmlFor="skill-title">Skill/Certification Name</Label>
            <Input id="skill-title" placeholder="e.g., Python Programming" value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <Button onClick={handleSubmit} className="w-full">Add Skill</Button>
    </div>
    );
};

const AddInsightForm = ({ setOpen, onAdd }: { setOpen: (open: boolean) => void, onAdd: (text: string) => void }) => {
    const [text, setText] = useState('');
    const handleSubmit = () => {
        if (text.trim()) {
            onAdd(text.trim());
            setOpen(false);
        }
    };
    return (
    <div className="space-y-4">
       <p className="text-sm text-muted-foreground">Add a personal insight, reflection, or a story you might want to use in an essay.</p>
       <div className="space-y-2">
           <Label htmlFor="insight-text">Your Insight</Label>
           <Textarea id="insight-text" placeholder="Reflect on a challenge, success, or meaningful experience..." value={text} onChange={e => setText(e.target.value)} />
       </div>
       <Button onClick={handleSubmit} className="w-full">Add Insight</Button>
   </div>
    );
};

export const BragSheet = React.memo(function BragSheet({ student, ecs, onAddAward, onAddSkill, onAddInsight }: BragSheetProps) {
    const [openAwardDialog, setOpenAwardDialog] = useState(false);
    const [openSkillDialog, setOpenSkillDialog] = useState(false);
    const [openInsightDialog, setOpenInsightDialog] = useState(false);

    const sortedEcs = ecs.sort((a, b) => {
        const tierOrder = { 'Tier 1': 3, 'Tier 2': 2, 'Tier 3': 1 };
        return tierOrder[b.tier] - tierOrder[a.tier] || parseInt(b.grade) - parseInt(a.grade);
    });

    const tierCounts = sortedEcs.reduce((acc, ec) => {
        acc[ec.tier] = (acc[ec.tier] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    
    const gpa = useMemo(() => calculateOverallGpa(student.grades), [student.grades]);

    return (
        <div className="grid gap-6 lg:grid-cols-3">
             <div className="lg:col-span-3">
                <Section title="Executive Summary" icon={<FileText className="h-6 w-6 text-primary" />} description="A high-level overview for your recommenders.">
                    <p className="text-sm text-muted-foreground">
                        {student.name} is a dedicated Grade {student.grade} student with primary interests in <span className="font-semibold text-foreground">{student.academicInterests}</span> and aspirations to pursue a career in <span className="font-semibold text-foreground">{student.careerAspirations.join(', ')}</span>. Their profile is distinguished by significant achievements in extracurriculars, including {tierCounts['Tier 1'] || 0} Tier 1 activities and {tierCounts['Tier 2'] || 0} Tier 2 activities.
                    </p>
                </Section>
            </div>
            <div className="lg:col-span-2 space-y-6">
                <Section title="Academic Profile" icon={<GraduationCap className="h-6 w-6 text-primary" />}>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <h4 className="font-semibold text-sm">GPA/Equiv.</h4>
                            <p className="text-lg font-bold text-primary">{gpa ?? 'N/A'}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <h4 className="font-semibold text-sm">SAT Score</h4>
                            <p className="text-lg font-bold text-primary">{student.satScore ?? 'N/A'}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50 border">
                            <h4 className="font-semibold text-sm">Academic System</h4>
                             <p className="text-sm text-muted-foreground mt-1">{student.academicSystem || 'N/A'}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50 border">
                             <h4 className="font-semibold text-sm">Interests</h4>
                             <p className="text-sm text-muted-foreground truncate mt-1" title={student.academicInterests}>{student.academicInterests || 'N/A'}</p>
                        </div>
                    </div>
                </Section>
                 <Section 
                    title="Extracurricular Impact" 
                    icon={<Activity className="h-6 w-6 text-primary" />}
                 >
                     <div className="space-y-4">
                        {sortedEcs.length > 0 ? (
                            sortedEcs.map(ec => <ECItem key={ec.id} ec={ec} grade={ec.grade} />)
                        ) : (
                            <p className="text-muted-foreground text-center py-4">No extracurriculars logged yet. Go to the Extracurriculars page to add some.</p>
                        )}
                    </div>
                </Section>
                 <Section 
                    title="Awards & Honors" 
                    icon={<Trophy className="h-6 w-6 text-primary" />}
                    description="A log of all your significant recognitions."
                    onAdd={
                         <Dialog open={openAwardDialog} onOpenChange={setOpenAwardDialog}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon"><PlusCircle className="h-5 w-5 text-primary"/></Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add Award or Honor</DialogTitle>
                                </DialogHeader>
                               <AddAwardForm setOpen={setOpenAwardDialog} onAdd={onAddAward} />
                            </DialogContent>
                        </Dialog>
                    }
                >
                    {student.awards && student.awards.length > 0 ? (
                         <ul className="space-y-2 list-disc list-inside">
                            {student.awards.map(award => <li key={award.id}>{award.title}</li>)}
                        </ul>
                    ) : (
                         <div className="text-center py-8 text-muted-foreground">
                            <p>No awards logged yet.</p>
                        </div>
                    )}
                </Section>
            </div>
            <div className="lg:col-span-1 space-y-6">
                 <Section title="Career & Goals" icon={<Briefcase className="h-6 w-6 text-primary" />}>
                    <div>
                        <h4 className="font-semibold mb-1">Career Aspirations</h4>
                        <div className="flex flex-wrap gap-1">
                            {student.careerAspirations && student.careerAspirations.length > 0 ? 
                                student.careerAspirations.map(c => <Badge key={c} variant="secondary">{c}</Badge>) :
                                <p className="text-sm text-muted-foreground">No career goals set.</p>
                            }
                        </div>
                    </div>
                </Section>
                <Section 
                    title="Skills & Certifications" 
                    icon={<Brain className="h-6 w-6 text-primary" />}
                     description="Technical and soft skills you've acquired."
                    onAdd={
                         <Dialog open={openSkillDialog} onOpenChange={setOpenSkillDialog}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon"><PlusCircle className="h-5 w-5 text-primary"/></Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add Skill or Certification</DialogTitle>
                                </DialogHeader>
                               <AddSkillForm setOpen={setOpenSkillDialog} onAdd={onAddSkill} />
                            </DialogContent>
                        </Dialog>
                    }
                >
                     {student.skills && student.skills.length > 0 ? (
                         <ul className="space-y-2 list-disc list-inside">
                            {student.skills.map(skill => <li key={skill.id}>{skill.title}</li>)}
                        </ul>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No skills logged yet.</p>
                        </div>
                    )}
                </Section>
                 <Section 
                    title="Personal Insights & Reflections" 
                    icon={<Heart className="h-6 w-6 text-primary" />}
                    description="Reflections for potential essay topics."
                    onAdd={
                         <Dialog open={openInsightDialog} onOpenChange={setOpenInsightDialog}>
                            <DialogTrigger asChild>
                                <Button variant="ghost" size="icon"><PlusCircle className="h-5 w-5 text-primary"/></Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add Personal Insight</DialogTitle>
                                </DialogHeader>
                               <AddInsightForm setOpen={setOpenInsightDialog} onAdd={onAddInsight} />
                            </DialogContent>
                        </Dialog>
                    }
                >
                     {student.insights && student.insights.length > 0 ? (
                         <ul className="space-y-2 list-disc list-inside text-sm">
                            {student.insights.map(insight => <li key={insight.id}>"{insight.text}"</li>)}
                        </ul>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No insights added.</p>
                        </div>
                    )}
                </Section>
            </div>
        </div>
    );
});
BragSheet.displayName = 'BragSheet';
