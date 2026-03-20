

"use client";

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { doc, collection } from 'firebase/firestore';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { universities } from '@/lib/university-data';
import type { Student, University, CollegeApplication, Task, StrategicIntelligenceMatrix, NoroPillars, EC } from '@/lib/types';
import { Loader2, Compass, FileText, Download, GraduationCap, Trophy, Activity, Brain, Star, TrendingUp, BarChart, TrendingDown, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { normalizeScore } from '@/lib/academics';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { calculateStrategicMatrix } from '@/lib/noro-engine';
import { StrategicIntelligenceMatrix } from '@/components/dashboard/strategic-genome-map';
import { cn } from '@/lib/utils';


// Dynamically import heavy components
const GradeTrendChart = dynamic(() => import('@/components/dashboard/grade-trend-chart').then(mod => mod.GradeTrendChart), {
    loading: () => <Skeleton className="h-[300px] w-full" />,
    ssr: false,
});
const StrategicGapRadar = dynamic(() => import('@/components/dashboard/strategic-gap-radar').then(mod => mod.StrategicGapRadar), {
    loading: () => <Skeleton className="h-[350px] w-full" />,
    ssr: false,
});


// --- Enhanced Sub-components ---

const ExecutiveSummary = ({ student, university, academicCoreIndex }: { student: Student, university: University, academicCoreIndex: number }) => {
    const getBand = (score: number) => {
        if (score >= 90) return "Elite";
        if (score >= 80) return "Strong";
        if (score >= 70) return "Competitive";
        return "Developing";
    };

    const primaryWeakness = useMemo(() => {
        if (!student.strategicMatrix) return "Profile Analysis";
        return Object.values(student.strategicMatrix).sort((a,b) => a.score - b.score)[0].name;
    }, [student.strategicMatrix]);
    
    const primaryStrength = useMemo(() => {
        if (!student.strategicMatrix) return "Leadership & Initiative";
        return Object.values(student.strategicMatrix).sort((a,b) => b.score - a.score)[0].name;
    }, [student.strategicMatrix]);

    const genomeScore = student.genomeHealthScore || 0;

    return (
        <Card className="report-page">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">1. Executive Summary</CardTitle>
                <CardDescription>A high-level overview of the strategic analysis for {student.name}.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <h4 className="font-semibold text-primary">Key Findings</h4>
                    <p className="text-sm text-muted-foreground">
                        This report benchmarks <span className="font-bold text-foreground">{student.name}'s</span> profile against the admissions model for <span className="font-bold text-foreground">{university.name}</span>. 
                        The current analysis indicates a <span className="font-bold text-foreground">{getBand(genomeScore).toLowerCase()}</span> profile, with a Genome Health Score of <span className="font-bold text-primary">{genomeScore}</span>.
                        The primary strategic advantage lies in <span className="font-bold text-foreground">{primaryStrength}</span>, while the most significant growth opportunity is in developing greater <span className="font-bold text-foreground">{primaryWeakness}</span>. The profile shows a <span className="font-bold text-foreground">{student.strategicMatrix?.momentumVector.momentum}</span> growth momentum, which is a positive indicator for admissions committees.
                    </p>
                </div>
                <div className="space-y-4 p-4 rounded-lg bg-muted/50 border">
                    <h4 className="font-semibold text-primary">Core Metrics</h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Genome Score:</span><span className="font-bold text-lg">{genomeScore}</span></div>
                        <div className="flex justify-between"><span>Academic Core Index:</span><span className="font-bold text-lg">{academicCoreIndex.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Profile Tier:</span><span className="font-bold">{getBand(genomeScore)}</span></div>
                        <div className="flex justify-between"><span>Profile Momentum:</span><span className="font-bold capitalize">{student.strategicMatrix?.momentumVector.momentum}</span></div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const AcademicDeepDive = ({ analytics }: { analytics: any }) => {
    return (
        <Card className="report-page">
            <CardHeader>
                <CardTitle className="text-2xl font-headline flex items-center gap-2"><GraduationCap/> 2. Academic Deep Dive</CardTitle>
                <CardDescription>Analysis of your grade progression, rigor, and alignment with your goals.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[300px]">
                    <GradeTrendChart data={analytics.yearlyAverages} />
                </div>
                <div className="space-y-4 p-4 rounded-lg bg-muted/50 border">
                     <h4 className="font-semibold text-primary">Key Academic Insights</h4>
                     <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-medium"><TrendingUp className="h-4 w-4 text-muted-foreground"/> Academic Trajectory</div>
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
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const ExtracurricularAnalysis = ({ student }: { student: Student }) => {
    const { topECs, tierCounts, domainFocus } = useMemo(() => {
        const allEcs = student.extracurriculars ? Object.values(student.extracurriculars).flat() : [];
        if (allEcs.length === 0) return { topECs: [], tierCounts: {}, domainFocus: [] };

        const tierOrder: Record<EC['tier'], number> = { 'Tier 1': 4, 'Tier 2': 3, 'Tier 3': 2, 'Tier 4': 1 };
        
        const sortedEcs = [...allEcs].sort((a, b) => tierOrder[b.tier] - tierOrder[a.tier] || parseInt(b.grade) - parseInt(a.grade));
        
        const counts = sortedEcs.reduce((acc, ec) => {
            acc[ec.tier] = (acc[ec.tier] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        const domainCounts = allEcs.reduce((acc, ec) => {
            if (ec.domain) {
                acc[ec.domain] = (acc[ec.domain] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);

        const domainFocus = Object.entries(domainCounts)
            .sort(([, countA], [, countB]) => countB - countA)
            .slice(0, 3)
            .map(([name, count]) => ({ name, count }));

        return { topECs: sortedEcs.slice(0, 3), tierCounts: counts, domainFocus };
    }, [student.extracurriculars]);

    return (
        <Card className="report-page">
            <CardHeader>
                <CardTitle className="text-2xl font-headline flex items-center gap-2"><Activity/> 3. Extracurricular Analysis</CardTitle>
                 <CardDescription>A breakdown of your activities by impact, tier, and domain.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 space-y-3">
                     <h4 className="font-semibold text-primary">Top 3 Most Impactful Activities</h4>
                    {topECs.length > 0 ? topECs.map(ec => (
                        <div key={ec.id} className="p-3 border rounded-lg bg-muted/50">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold">{ec.title}</p>
                                <span className="text-xs font-bold text-primary">{ec.tier}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{ec.description}</p>
                        </div>
                    )) : <p className="text-sm text-muted-foreground">No activities logged.</p>}
                 </div>
                 <div className="space-y-4 p-4 rounded-lg bg-muted/50 border">
                    <h4 className="font-semibold text-primary">Tier Distribution</h4>
                    <div className="space-y-2 text-sm">
                        {['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'].map(tier => (
                            <div key={tier} className="flex justify-between">
                                <span>{tier}:</span>
                                <span className="font-bold">{tierCounts[tier] || 0}</span>
                            </div>
                        ))}
                    </div>
                    <div className="pt-4 border-t">
                        <h5 className="font-semibold text-primary text-sm mb-2">Domain Focus</h5>
                        <div className="space-y-2 text-sm">
                             {domainFocus.length > 0 ? domainFocus.map(domain => (
                                <div key={domain.name} className="flex justify-between">
                                    <span>{domain.name}:</span>
                                    <span className="font-bold">{domain.count} {domain.count === 1 ? 'activity' : 'activities'}</span>
                                </div>
                            )) : <p className="text-xs text-muted-foreground">No domains identified.</p>}
                        </div>
                    </div>
                 </div>
            </CardContent>
        </Card>
    )
}

const StrategicMatrixReport = ({ student }: { student: Student }) => {
    return (
        <Card className="report-page">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">4. Strategic Intelligence Matrix</CardTitle>
                <CardDescription>Your profile's scores across the 6 core strategic dimensions.</CardDescription>
            </CardHeader>
            <CardContent>
                 <StrategicIntelligenceMatrix matrix={student.strategicMatrix} isLoading={false} />
            </CardContent>
        </Card>
    );
};

const StrategicGapAnalysis = ({ student, university }: { student: Student, university: University }) => {
    const defaultPillars: NoroPillars = {
        academicDepth: 0, academicConsistency: 0, intellectualArchitecture: 0, researchPenetration: 0,
        leadershipCentrality: 0, initiativeDensity: 0, competitiveAlignment: 0, strategicMomentum: 0, executionReliability: 0,
    };
    return (
        <Card className="report-page">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">5. Profile vs. Benchmark Deep Dive</CardTitle>
                <CardDescription>Your 9-pillar profile benchmarked against the median for admitted students at {university.name}.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
                 <StrategicGapRadar
                    pillars={student.noroPillars || defaultPillars}
                    benchmark={university.admittedAxisAverages}
                    universityName={university.name}
                />
            </CardContent>
        </Card>
    );
};

const MentorAdvisory = ({ student }: { student: Student }) => {
     const advisory = useMemo(() => {
        if (!student.strategicMatrix) return { priorities: [], warnings: [] };

        const sortedDimensions = Object.values(student.strategicMatrix).sort((a,b) => a.score - b.score);
        
        const priorities = sortedDimensions.slice(0, 3).map(d => d.leverageActions[0]);
        const warnings = sortedDimensions.slice(0, 2).map(d => `Your ${d.name} score of ${d.score} is significantly below the T20 benchmark.`);
        
        return { priorities, warnings };
    }, [student.strategicMatrix]);

     return (
     <Card className="report-page">
        <CardHeader>
            <CardTitle className="text-2xl font-headline flex items-center gap-2"><Trophy/> 6. Strategic Action Plan</CardTitle>
            <CardDescription>Auto-generated strategic recommendations based on your profile analysis.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div>
                <h4 className="font-semibold text-primary">Top 3 High-Leverage Priorities</h4>
                <ol className="list-decimal list-inside text-sm space-y-2 mt-2">
                    {advisory.priorities.map((item, index) => <li key={index} className="p-2 bg-muted/30 rounded-md border-l-2 border-primary">{item}</li>)}
                </ol>
            </div>
             <div>
                <h4 className="font-semibold text-destructive">Critical Risk Warnings</h4>
                <ul className="list-disc list-inside text-sm space-y-2 mt-2">
                    {advisory.warnings.map((item, index) => <li key={index} className="p-2 bg-destructive/10 rounded-md border-l-2 border-destructive">{item}</li>)}
                </ul>
            </div>
        </CardContent>
    </Card>
    );
};


export default function StrategicReportPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [displayProfile, setDisplayProfile] = useState<Student | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isProfileLoading } = useDoc<Student>(studentDocRef);

    const applicationsCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'applicationPlans') : null), [user, firestore]);
    const { data: applications, isLoading: areAppsLoading } = useCollection<CollegeApplication>(applicationsCollectionRef);
    
    const tasksCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'tasks') : null), [user, firestore]);
    const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollectionRef);

    const targetUniversity = useMemo(() => {
        if (!applications || applications.length === 0) return universities[0]; // Default to first university if none are tracked
        const sortedByCompetitiveness = [...applications].sort((a, b) => {
            const uniA = universities.find(u => u.id === a.id);
            const uniB = universities.find(u => u.id === b.id);
            return (uniB?.competitivenessIndex || 0) - (uniA?.competitivenessIndex || 0);
        });
        return universities.find(u => u.id === sortedByCompetitiveness[0].id) || universities[0];
    }, [applications]);

    const focusedApplication = useMemo(() => {
      return applications?.find(a => a.id === targetUniversity.id);
    }, [applications, targetUniversity]);
    
    useEffect(() => {
        if (isUserLoading || isProfileLoading || areAppsLoading || areTasksLoading) {
            setIsLoading(true);
            return;
        }

        if (student) {
            const timer = setTimeout(() => {
                const snapshot = calculateStrategicMatrix(student, targetUniversity, focusedApplication, tasks);
                setDisplayProfile(snapshot);
                setIsLoading(false);
            }, 500); // Small delay to allow for UI to feel responsive
            return () => clearTimeout(timer);
        } else {
            // Handle case where student is loaded but null (no profile)
            setIsLoading(false);
            setDisplayProfile(null);
        }

    }, [isUserLoading, isProfileLoading, areAppsLoading, areTasksLoading, student, targetUniversity, focusedApplication, tasks]);
    
    const academicAnalytics = useMemo(() => {
        const studentForAnalysis = displayProfile || student;
        if (!studentForAnalysis?.grades) return {
            yearlyAverages: [], overallAverage: '0.00', strongestSubject: null, weakestSubject: null,
            trendScore: 50, subjectRigorScore: '0', academicCoreIndex: 0, trajectoryAnalysis: {text: "Awaiting Data", color: "", icon: <BarChart className="h-4 w-4" />}, majorAlignment: {text: 'Not Set', color: '', icon: <AlertTriangle className="h-4 w-4" />}
        };

        const { grades } = studentForAnalysis;
        const gradeKeys: (keyof typeof grades)[] = ["8", "9", "10", "11", "12"];
        const yearlyAverages: { name: string; average: number }[] = [];
        let allSubjects: {name: string, normalized: number, category: string}[] = [];
        let totalRigor = 0;
        let coreSubjectScores: number[] = [];

        for (const key of gradeKeys) {
            const grade = grades[key];
            if (grade && grade.subjects.length > 0) {
                const normalizedScores = grade.subjects.map(s => {
                    const normalized = normalizeScore(s.score, s.maxScore);
                    allSubjects.push({ name: s.name, normalized, category: s.category });
                    if (s.rigor === 'HL' || s.rigor === 'AP' || s.rigor === 'Advanced') {
                        totalRigor += 1;
                    }
                    if (s.category === 'STEM' || s.category === 'Humanities') {
                        coreSubjectScores.push(normalized);
                    }
                    return normalized;
                });
                const yearAvg = normalizedScores.reduce((a, b) => a + b, 0) / normalizedScores.length;
                yearlyAverages.push({ name: `${key}th`, average: parseFloat(yearAvg.toFixed(2)) });
            }
        }
        
        let trendScore = 50; 
        if (yearlyAverages.length > 1) {
            const n = yearlyAverages.length;
            const y = yearlyAverages.map(d => d.average);
            const slope = (y[n-1] - y[0]) / (n-1);
            trendScore = Math.min(100, Math.max(0, 50 + slope * 2)); // Adjusted sensitivity
        }

        let trajectoryAnalysis = { text: "Awaiting Data", color: "text-muted-foreground", icon: <BarChart className="h-4 w-4" /> };
        if (yearlyAverages.length > 1) {
            if (trendScore > 65) trajectoryAnalysis = { text: "Strong Upward Trend", color: "text-green-500", icon: <TrendingUp className="h-4 w-4"/> };
            else if (trendScore > 50) trajectoryAnalysis = { text: "Positive Growth", color: "text-green-400", icon: <TrendingUp className="h-4 w-4"/> };
            else if (trendScore > 45) trajectoryAnalysis = { text: "Stable Performance", color: "text-yellow-400", icon: <BarChart className="h-4 w-4" /> };
            else trajectoryAnalysis = { text: "Downward Trend", color: "text-destructive", icon: <TrendingDown className="h-4 w-4" /> };
        }

        let majorAlignment = { text: 'Not Set', color: 'text-muted-foreground', icon: <AlertTriangle className="h-4 w-4" /> };
        if (studentForAnalysis.careerAspirations && studentForAnalysis.careerAspirations.length > 0 && allSubjects.length > 0) {
            allSubjects.sort((a,b)=>b.normalized - a.normalized);
            const strongestSubject = allSubjects[0];
            const primaryAspiration = studentForAnalysis.careerAspirations[0];
            const isStemStrong = strongestSubject.category === 'STEM' && strongestSubject.normalized > 85;

            if (['Software Engineer', 'Data Scientist', 'Doctor (Physician)'].includes(primaryAspiration) && isStemStrong) {
                majorAlignment = { text: 'Strong Alignment with STEM', color: 'text-green-500', icon: <CheckCircle className="h-4 w-4" /> };
            } else if (['Investment Banker', 'Management Consultant'].includes(primaryAspiration) && (strongestSubject.category === 'Business' || strongestSubject.category === 'Humanities')) {
                 majorAlignment = { text: 'Good Alignment with Business/Econ', color: 'text-yellow-500', icon: <CheckCircle className="h-4 w-4" /> };
            } else {
                 majorAlignment = { text: 'Moderate Alignment', color: 'text-yellow-500', icon: <AlertTriangle className="h-4 w-4" /> };
            }
        }

        const subjectRigorScore = Math.min(100, (totalRigor / 8) * 100); 
        const coreSubjectStrength = coreSubjectScores.length > 0 ? coreSubjectScores.reduce((a, b) => a + b, 0) / coreSubjectScores.length : 0;
        const academicCoreIndex = (trendScore * 0.4) + (subjectRigorScore * 0.3) + (coreSubjectStrength * 0.3);

        return { yearlyAverages, academicCoreIndex, trajectoryAnalysis, subjectRigorScore: subjectRigorScore.toFixed(0), majorAlignment };
    }, [displayProfile, student]);

    if (isLoading) {
        return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <p className="ml-4">Generating Your Strategic Report...</p></div>;
    }
    
    if (!displayProfile) {
         return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 rounded-lg border border-dashed">
                <FileText className="h-16 w-16 text-muted-foreground mb-4"/>
                <h2 className="text-2xl font-bold font-headline">Could Not Generate Report</h2>
                <p className="text-muted-foreground max-w-md mt-2">
                    We couldn't find a student profile to generate a report. Please ensure you have completed the onboarding process.
                </p>
                 <Button className="mt-4" asChild>
                    <a href="/dashboard/student-profile">Go to Profile</a>
                </Button>
            </div>
        );
    }

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center no-print">
                <div>
                    <h1 className="text-3xl font-headline tracking-tight">Strategic Intelligence Report</h1>
                    <p className="text-muted-foreground">Generated for {displayProfile.name} | Target Benchmark: {targetUniversity.name}</p>
                </div>
                <Button onClick={handlePrint} className="ml-auto">
                    <Download className="mr-2 h-4 w-4" />
                    Download as PDF
                </Button>
            </div>
            
            <div id="strategic-report-area" className="printable-area space-y-8">
                <header className="report-page-header hidden print:flex">
                     <div className="flex items-center gap-2 font-headline font-bold text-2xl text-primary">
                        <Compass className="h-8 w-8" />
                        <span>Noro Strategic Report</span>
                    </div>
                    <div className="text-right">
                        <p className="font-bold">{displayProfile.name}</p>
                        <p className="text-sm">{new Date().toLocaleDateString()}</p>
                    </div>
                </header>

                <ExecutiveSummary student={displayProfile} university={targetUniversity} academicCoreIndex={academicAnalytics.academicCoreIndex} />
                <AcademicDeepDive analytics={academicAnalytics} />
                <ExtracurricularAnalysis student={displayProfile} />
                <StrategicMatrixReport student={displayProfile} />
                <StrategicGapAnalysis student={displayProfile} university={targetUniversity} />
                <MentorAdvisory student={displayProfile} />
            </div>
        </div>
    );
}
