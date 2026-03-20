

"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { GraduationCap, TrendingUp, Brain, Star, Edit, PlusCircle, Save, Loader2, BarChart, TrendingDown, CheckCircle, AlertTriangle, Wand2, ArrowRight } from 'lucide-react';
import type { Student, Grade, Subject, GradeHistory, AcademicSystem } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';


const GradeTrendChart = dynamic(() => import('@/components/dashboard/grade-trend-chart').then(mod => mod.GradeTrendChart), {
    loading: () => <Skeleton className="h-[250px] w-full" />,
    ssr: false,
});


const SUBJECT_CATEGORIES: Subject['category'][] = ["STEM", "Humanities", "Business", "Arts", "Language", "Other"];
const RIGOR_LEVELS: Subject['rigor'][] = ["Standard", "Advanced", "HL", "AP"];

// --- Helper Functions ---
const normalizeScore = (score: number, maxScore: number) => (score / maxScore) * 100;

const curriculumDefaults: Record<AcademicSystem, { maxScore: number }> = {
    'IB': { maxScore: 7 },
    'CBSE/ICSE': { maxScore: 100 },
    'US': { maxScore: 4 }, // Assuming GPA on a 4.0 scale
    'Cambridge': { maxScore: 100 }, // Assuming UMS/Percentage
    'Other': { maxScore: 100 },
};

// --- Sub Components ---
const SubjectEditorDialog = ({ grade, gradeData, onSave, studentSystem, children }: { grade: keyof GradeHistory, gradeData: Grade | undefined, onSave: (subjects: Subject[], curriculum: AcademicSystem) => void, studentSystem?: AcademicSystem, children: React.ReactNode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [system, setSystem] = useState<AcademicSystem>('CBSE/ICSE');

    useEffect(() => {
        if (isOpen) {
            setSubjects(gradeData?.subjects || []);
            setSystem(gradeData?.curriculum || studentSystem || 'CBSE/ICSE');
        }
    }, [gradeData, studentSystem, isOpen]);

    const handleAddSubject = () => {
        setSubjects([...subjects, { name: '', score: 0, maxScore: curriculumDefaults[system].maxScore, rigor: 'Standard', category: 'Other' }]);
    };

    const handleSubjectChange = (index: number, field: keyof Subject, value: string | number) => {
        const newSubjects = [...subjects];
        const subject = { ...newSubjects[index] };
        
        if (field === 'score' || field === 'maxScore') {
            (subject as any)[field] = Number(value);
        } else {
            (subject as any)[field] = value;
        }
        
        newSubjects[index] = subject;
        setSubjects(newSubjects);
    };

    const handleSystemChange = (newSystem: AcademicSystem) => {
        setSystem(newSystem);
        const maxScore = curriculumDefaults[newSystem].maxScore;
        setSubjects(subjects.map(s => ({ ...s, maxScore })));
    };
    
    const handleSaveChanges = () => {
        onSave(subjects, system);
        setIsOpen(false);
    };

    return (
         <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Edit Grades for {grade}th Grade</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                     <div className="space-y-2">
                        <Label>Academic System for this Grade</Label>
                         <Select value={system} onValueChange={handleSystemChange}>
                            <SelectTrigger><SelectValue/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="US">US System (GPA)</SelectItem>
                                <SelectItem value="IB">International Baccalaureate (IB)</SelectItem>
                                <SelectItem value="CBSE/ICSE">Indian Boards (CBSE/ICSE)</SelectItem>
                                <SelectItem value="Cambridge">Cambridge International (A-Levels)</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                     </div>
                    <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
                    {subjects.map((subject, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center p-2 border rounded-md">
                            <Input placeholder="Subject Name" value={subject.name} onChange={(e) => handleSubjectChange(index, 'name', e.target.value)} />
                             <Input type="number" placeholder="Score" value={subject.score} onChange={(e) => handleSubjectChange(index, 'score', e.target.value)} />
                             <Input type="number" placeholder="Max" value={subject.maxScore} onChange={(e) => handleSubjectChange(index, 'maxScore', e.target.value)} />
                            <Select value={subject.rigor} onValueChange={(v: Subject['rigor']) => handleSubjectChange(index, 'rigor', v)}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    {RIGOR_LEVELS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Select value={subject.category} onValueChange={(v: Subject['category']) => handleSubjectChange(index, 'category', v)}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                     {SUBJECT_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    ))}
                    </div>
                    <Button variant="outline" onClick={handleAddSubject}><PlusCircle className="mr-2 h-4 w-4"/>Add Subject</Button>
                </div>
                 <Button onClick={handleSaveChanges} className="w-full"><Save className="mr-2 h-4 w-4"/>Save Changes for {grade}th Grade</Button>
            </DialogContent>
        </Dialog>
    );
};


const SubjectSelectionEngine = ({ student }: { student: Student }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(1);
    const [selections, setSelections] = useState({
        career: '',
        strength: '',
        rigor: '',
        goal: ''
    });
    const [result, setResult] = useState<any>(null);

    const handleSelect = (field: keyof typeof selections, value: string) => {
        setSelections(prev => ({ ...prev, [field]: value }));
        setTimeout(() => setStep(prev => prev + 1), 300);
    };

    const runEngine = () => {
        // This is a mock engine. A real implementation would have complex logic.
        const mockResult = {
            subjects: [
                { name: 'Math AA HL', reason: 'Critical for all engineering and CS programs globally.' },
                { name: 'Physics HL', reason: 'Fundamental for engineering principles.' },
                { name: 'Chemistry HL', reason: 'Keeps options open for chemical or biomedical engineering.' },
                { name: 'English A SL', reason: 'Standard requirement for language proficiency.' },
                { name: 'Economics SL', reason: 'Provides a broader understanding of global markets.' },
                { name: 'Spanish ab initio SL', reason: 'Demonstrates global awareness and fulfills diploma requirements.' }
            ],
            summary: 'This combination maximizes your chances for top engineering programs globally.',
            warning: 'This is a high-rigor combination that requires strong time management.',
            noroImpact: '+12'
        };
        setResult(mockResult);
        setStep(5); // Move to result step
    };
    
    const reset = () => {
        setStep(1);
        setResult(null);
        setSelections({ career: '', strength: '', rigor: '', goal: '' });
        setIsOpen(false);
    }

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div>
                        <DialogTitle>What are you most interested in?</DialogTitle>
                        <RadioGroup onValueChange={(v) => handleSelect('career', v)} className="mt-4 space-y-2">
                           {['Engineering/CS', 'Medicine/Biology', 'Business/Finance', 'Humanities/Law', 'Undecided'].map(opt => (
                               <Label key={opt} className="flex items-center space-x-2 p-3 border rounded-md hover:bg-accent cursor-pointer has-[:checked]:border-primary">
                                   <RadioGroupItem value={opt} id={opt} />
                                   <span>{opt}</span>
                               </Label>
                           ))}
                        </RadioGroup>
                    </div>
                );
             case 2:
                return (
                    <div>
                        <DialogTitle>How comfortable are you with academic rigor?</DialogTitle>
                        <RadioGroup onValueChange={(v) => handleSelect('rigor', v)} className="mt-4 space-y-2">
                           {['High (challenge me)', 'Moderate (balanced)', 'Standard (manageable)'].map(opt => (
                               <Label key={opt} className="flex items-center space-x-2 p-3 border rounded-md hover:bg-accent cursor-pointer has-[:checked]:border-primary">
                                   <RadioGroupItem value={opt} id={opt} />
                                   <span>{opt}</span>
                               </Label>
                           ))}
                        </RadioGroup>
                    </div>
                );
             case 3:
                return (
                    <div>
                        <DialogTitle>What level of university are you aiming for?</DialogTitle>
                         <RadioGroup onValueChange={(v) => handleSelect('goal', v)} className="mt-4 space-y-2">
                           {['Top 20 Global', 'Top 50 Global', 'Flexible/Best Fit'].map(opt => (
                               <Label key={opt} className="flex items-center space-x-2 p-3 border rounded-md hover:bg-accent cursor-pointer has-[:checked]:border-primary">
                                   <RadioGroupItem value={opt} id={opt} />
                                   <span>{opt}</span>
                               </Label>
                           ))}
                        </RadioGroup>
                    </div>
                );
            case 4:
                return (
                    <div className="text-center">
                        <DialogTitle>Ready to Generate Your Strategy?</DialogTitle>
                        <p className="text-muted-foreground mt-2">We will analyze your inputs to generate a personalized subject combination.</p>
                        <Button onClick={runEngine} size="lg" className="mt-6">Generate My Subject Strategy</Button>
                    </div>
                );
            case 5:
                return (
                    <div>
                        <DialogTitle className="text-primary">Your Recommended Subject Strategy</DialogTitle>
                         <div className="mt-4 space-y-4">
                            <Card><CardHeader><CardTitle>Recommended {student.academicSystem === 'IB' ? 'IB Subjects' : 'A-Levels'}</CardTitle></CardHeader><CardContent className="space-y-2">
                                {result.subjects.map((s:any) => <div key={s.name}><p className="font-semibold">{s.name}</p><p className="text-xs text-muted-foreground">{s.reason}</p></div>)}
                            </CardContent></Card>
                             <Card><CardHeader><CardTitle className="text-sm">Strategy Summary</CardTitle></CardHeader><CardContent><p className="text-sm">{result.summary}</p></CardContent></Card>
                            <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertDescription>{result.warning}</AlertDescription></Alert>
                             <div className="text-center font-bold text-lg">Projected NORO Score Impact: <span className="text-green-400">{result.noroImpact}</span></div>
                        </div>
                         <Button onClick={reset} className="w-full mt-6">Done</Button>
                    </div>
                );
            default: return null;
        }
    }
    
    if (!student.academicSystem || !['IB', 'Cambridge'].includes(student.academicSystem)) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Card className="bg-primary/10 border-primary/20 hover:bg-primary/20 cursor-pointer transition-colors">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-primary font-headline"><Wand2/> Confused About Subject Selection?</CardTitle>
                        <CardDescription>
                            Get a personalized subject strategy for your {student.academicSystem === 'IB' ? 'IB DP' : 'A-Levels'}.
                            <span className="font-bold block mt-1">This tool is most effective for students planning their subjects in Grade 8 or 10.</span>
                        </CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button className="w-full">Explore Recommendations <ArrowRight className="h-4 w-4 ml-2"/></Button>
                    </CardFooter>
                </Card>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                 <div className="flex items-center gap-4">
                    <Progress value={(step / 5) * 100} className="w-full" />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">Step {step} of 5</span>
                </div>
                <div className="min-h-[300px] flex items-center justify-center">
                    {renderStep()}
                </div>
            </DialogContent>
        </Dialog>
    );
};


// --- Main Page Component ---
export default function MyGradesPage() {
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();
    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const handleSaveGrades = (gradeKey: keyof GradeHistory, subjects: Subject[], curriculum: AcademicSystem) => {
         if (!student) return;
         
         const newGrades: GradeHistory = { 
            ...student.grades, 
            [gradeKey]: {
                curriculum,
                subjects: subjects
            }
        };

        if (studentDocRef) {
            updateDocumentNonBlocking(studentDocRef, { grades: newGrades });
            toast({ title: "Grades Updated!", description: `Your grades for ${gradeKey}th grade have been saved.` });
        }
    };

    const analytics = useMemo(() => {
        const grades = student?.grades;
        const allSubjects = grades ? Object.values(grades).flatMap(g => g?.subjects || []) : [];
        if (!grades || allSubjects.length === 0) return {
            yearlyAverages: [], academicCoreIndex: 0, trajectoryAnalysis: {text: "Awaiting Data", color: "", icon: <BarChart className="h-4 w-4" />}, subjectRigorScore: '0', strongestDomain: 'N/A', weakestDomain: 'N/A', rigorVsPerf: 'Awaiting data.', majorAlignment: {text: 'Not Set', color: '', icon: <AlertTriangle className="h-4 w-4" />}, strongestSubject: null, weakestSubject: null
        };

        const rigorWeights = { 'AP': 1.2, 'HL': 1.2, 'Advanced': 1.1, 'Standard': 1.0 };
        const gradeKeys: (keyof GradeHistory)[] = ["8", "9", "10", "11", "12"];
        
        const yearlyAverages: { name: string; average: number }[] = [];
        let weightedScores: number[] = [];
        let totalRigorPotential = 0;
        let domainScores: { [key: string]: number[] } = {};

        for (const key of gradeKeys) {
            const grade = grades[key];
            if (grade && grade.subjects.length > 0) {
                const normalizedScores = grade.subjects.map(s => {
                    const normalized = normalizeScore(s.score, s.maxScore);
                    const weight = rigorWeights[s.rigor] || 1;
                    weightedScores.push(normalized * weight);
                    totalRigorPotential += weight;
                    if (!domainScores[s.category]) domainScores[s.category] = [];
                    domainScores[s.category].push(normalized);
                    return normalized;
                });
                const yearAvg = normalizedScores.reduce((a, b) => a + b, 0) / normalizedScores.length;
                yearlyAverages.push({ name: `${key}th`, average: parseFloat(yearAvg.toFixed(2)) });
            }
        }
        
        // --- Consistency & Trend ---
        let trendScore = 50; 
        if (yearlyAverages.length > 1) {
            const n = yearlyAverages.length;
            const y = yearlyAverages.map(d => d.average);
            const slope = (y[n - 1] - y[0]) / (n - 1); // Simplified slope
            trendScore = Math.min(100, Math.max(0, 50 + slope * 3));
        }

        let trajectoryAnalysis = { text: "Awaiting Data", color: "text-muted-foreground", icon: <BarChart className="h-4 w-4" /> };
        if (yearlyAverages.length > 1) {
            if (trendScore > 65) trajectoryAnalysis = { text: "Strong Upward Trend", color: "text-green-500", icon: <TrendingUp className="h-4 w-4"/> };
            else if (trendScore > 45) trajectoryAnalysis = { text: "Stable Performance", color: "text-yellow-400", icon: <BarChart className="h-4 w-4" /> };
            else trajectoryAnalysis = { text: "Downward Trend", color: "text-destructive", icon: <TrendingDown className="h-4 w-4" /> };
        }

        // --- Overall Scores ---
        const subjectRigorScore = (totalRigorPotential / allSubjects.length) * 50;
        const avgWeightedScore = weightedScores.length > 0 ? weightedScores.reduce((a, b) => a + b, 0) / weightedScores.length : 0;
        const academicCoreIndex = (avgWeightedScore * 0.5) + (trendScore * 0.3) + (subjectRigorScore * 0.2);

        // --- Domain Analysis ---
        const avgDomainScores = Object.entries(domainScores).map(([domain, scores]) => ({ domain, avg: scores.reduce((a,b) => a+b, 0) / scores.length }));
        avgDomainScores.sort((a, b) => b.avg - a.avg);
        const strongestDomain = avgDomainScores.length > 0 ? avgDomainScores[0].domain : 'N/A';
        const weakestDomain = avgDomainScores.length > 1 ? avgDomainScores[avgDomainScores.length - 1].domain : 'N/A';

        // --- Subject Analysis ---
        const allSubjectsWithNormalized = allSubjects.map(s => ({ ...s, normalized: normalizeScore(s.score, s.maxScore)}));
        allSubjectsWithNormalized.sort((a, b) => b.normalized - a.normalized);
        const strongestSubject = allSubjectsWithNormalized.length > 0 ? allSubjectsWithNormalized[0] : null;
        const weakestSubject = allSubjectsWithNormalized.length > 0 ? allSubjectsWithNormalized[allSubjectsWithNormalized.length - 1] : null;

        // --- Insight Generation ---
        let rigorVsPerf = "Your performance is consistent across different rigor levels.";
        const highRigorSubjects = allSubjectsWithNormalized.filter(s => s.rigor === 'AP' || s.rigor === 'HL');
        const lowRigorSubjects = allSubjectsWithNormalized.filter(s => s.rigor === 'Standard');
        if (highRigorSubjects.length > 0 && lowRigorSubjects.length > 0) {
            const highRigorAvg = highRigorSubjects.reduce((a, b) => a + b.normalized, 0) / highRigorSubjects.length;
            const lowRigorAvg = lowRigorSubjects.reduce((a, b) => a + b.normalized, 0) / lowRigorSubjects.length;
            if (highRigorAvg > lowRigorAvg + 5) rigorVsPerf = "You excel in high-rigor subjects, a strong signal for top universities.";
            if (lowRigorAvg > highRigorAvg + 5) rigorVsPerf = "Your highest scores are in standard courses. Consider increasing rigor.";
        }

        let majorAlignment = { text: 'Not Set', color: 'text-muted-foreground', icon: <AlertTriangle className="h-4 w-4" /> };
         if (student?.careerAspirations && student.careerAspirations.length > 0 && strongestSubject) {
            const primaryAspiration = student.careerAspirations[0];
            const isStemStrong = strongestDomain === 'STEM' && avgDomainScores[0].avg > 85;

            if (['Software Engineer', 'Data Scientist', 'Doctor (Physician)'].includes(primaryAspiration) && isStemStrong) {
                majorAlignment = { text: 'Strong Alignment with STEM', color: 'text-green-500', icon: <CheckCircle className="h-4 w-4" /> };
            } else if (['Investment Banker', 'Management Consultant'].includes(primaryAspiration) && (strongestDomain === 'Business' || strongestDomain === 'Humanities')) {
                 majorAlignment = { text: 'Good Alignment with Business/Econ', color: 'text-yellow-500', icon: <CheckCircle className="h-4 w-4" /> };
            } else {
                 majorAlignment = { text: 'Moderate Alignment', color: 'text-yellow-500', icon: <AlertTriangle className="h-4 w-4" /> };
            }
        }

        return { yearlyAverages, academicCoreIndex, trajectoryAnalysis, subjectRigorScore: subjectRigorScore.toFixed(0), strongestDomain, weakestDomain, rigorVsPerf, majorAlignment, strongestSubject, weakestSubject };
    }, [student]);


    if (isStudentLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    if (!student) {
         return <div className="text-center p-8">Could not load student profile. Please try again later.</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Academic Intelligence Center</h1>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="section-title">Grade-by-Grade Breakdown</CardTitle>
                            <CardDescription>View, add, or edit your subjects and scores for each academic year.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="multiple" defaultValue={['11', '12']}>
                                {(["8", "9", "10", "11", "12"] as (keyof GradeHistory)[]).map(gradeKey => {
                                    const gradeInfo = student?.grades?.[gradeKey];
                                    const yearAvg = analytics.yearlyAverages.find(y => y.name === `${gradeKey}th`)?.average;
                                    return (
                                        <AccordionItem value={gradeKey} key={gradeKey}>
                                            <AccordionTrigger>
                                                <div className="flex justify-between items-center w-full pr-4">
                                                    <span className="text-lg font-semibold">{gradeKey}th Grade</span>
                                                    <div className="flex items-center gap-4">
                                                        <span className="text-sm text-muted-foreground">{gradeInfo?.subjects?.length || 0} subjects</span>
                                                        {yearAvg && <Badge variant="secondary">Avg: {yearAvg.toFixed(1)}%</Badge>}
                                                    </div>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <div className="p-4 bg-muted/30 rounded-md">
                                                {gradeInfo?.subjects && gradeInfo.subjects.length > 0 ? (
                                                     <Table>
                                                        <TableHeader>
                                                            <TableRow>
                                                                <TableHead>Subject</TableHead>
                                                                <TableHead>Score</TableHead>
                                                                <TableHead>Rigor</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {gradeInfo.subjects.map((sub, i) => (
                                                                <TableRow key={i}>
                                                                    <TableCell className="font-medium">{sub.name}</TableCell>
                                                                    <TableCell>{sub.score}/{sub.maxScore}</TableCell>
                                                                    <TableCell><Badge variant="outline">{sub.rigor}</Badge></TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                     </Table>
                                                ) : <p className="text-center text-sm text-muted-foreground py-4">No subjects added for this grade.</p>}
                                                <div className="text-right mt-4">
                                                    <SubjectEditorDialog
                                                        grade={gradeKey}
                                                        gradeData={gradeInfo}
                                                        onSave={(subjects, curriculum) => handleSaveGrades(gradeKey, subjects, curriculum)}
                                                        studentSystem={student?.academicSystem}
                                                    >
                                                        <Button><Edit className="h-4 w-4 mr-2" /> Edit Grades</Button>
                                                    </SubjectEditorDialog>
                                                </div>
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    );
                                })}
                            </Accordion>
                        </CardContent>
                    </Card>
                    <SubjectSelectionEngine student={student} />
                </div>
                
                <div className="lg:col-span-1 space-y-6">
                    <Card className="bg-gradient-to-br from-card to-primary/5 border-primary/20">
                         <CardHeader>
                             <div className="flex items-center gap-3">
                                 <GraduationCap className="h-8 w-8 text-primary" />
                                <div>
                                    <CardTitle className="section-title text-primary font-headline text-2xl">Academic Core Index</CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className="text-7xl font-bold text-primary">{analytics.academicCoreIndex.toFixed(2)}</p>
                            <p className="text-muted-foreground mt-1">A holistic measure of your academic profile's strength, rigor, and growth.</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Key Academic Insights</CardTitle>
                            <CardDescription>AI-powered analysis of your academic profile.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 font-medium"><TrendingUp className="h-4 w-4 text-muted-foreground"/> Trajectory</div>
                                <div className={cn("flex items-center gap-2 font-semibold", analytics.trajectoryAnalysis.color)}>{analytics.trajectoryAnalysis.icon} {analytics.trajectoryAnalysis.text}</div>
                            </div>
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 font-medium"><Brain className="h-4 w-4 text-muted-foreground"/> Subject Rigor</div>
                                <span className="font-semibold">{analytics.subjectRigorScore}%</span>
                            </div>
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 font-medium"><Star className="h-4 w-4 text-muted-foreground"/> Major Alignment</div>
                                <div className={cn("flex items-center gap-2 text-sm font-semibold", analytics.majorAlignment.color)}>{analytics.majorAlignment.icon} {analytics.majorAlignment.text}</div>
                            </div>
                             <div className="space-y-1">
                                <div className="text-sm font-medium">Rigor vs. Performance</div>
                                <p className="text-xs text-muted-foreground">{analytics.rigorVsPerf}</p>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <div className="font-medium">Strongest Domain: <span className="font-semibold text-foreground">{analytics.strongestDomain}</span></div>
                                <div className="font-medium">Weakest Domain: <span className="font-semibold text-foreground">{analytics.weakestDomain}</span></div>
                            </div>
                        </CardContent>
                    </Card>

                     <GradeTrendChart data={analytics.yearlyAverages} />
                </div>
            </div>
        </div>
    );
}


