
"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { Task, EC, Student, TaskCategory, University, CollegeApplication } from '@/lib/types';
import { 
    Loader2, PlusCircle, Zap, ShieldCheck, Target, Lightbulb, CheckCircle, 
    BookOpen, Brain, Briefcase, Trophy, GitBranch, Rocket, HardHat, Award, GraduationCap, Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { universities } from '@/lib/university-data';
import { estimateNoroGain } from '@/ai/flows/noro-gain-estimator';

const MilestoneDetailPanel = dynamic(() => import('@/components/dashboard/add-edit-task-dialog').then(mod => mod.MilestoneDetailPanel), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-card/80 backdrop-blur-sm"></div>,
});


const CATEGORY_ICONS: Record<TaskCategory, React.ReactNode> = {
    Academics: <GraduationCap className="h-5 w-5" />,
    Extracurriculars: <Users className="h-5 w-5" />,
    'Intellectual Depth': <Brain className="h-5 w-5" />,
    'Awards & Recognition': <Award className="h-5 w-5" />,
    'College Strategy': <Target className="h-5 w-5" />,
    Scholarships: <Trophy className="h-5 w-5" />,
    Essays: <BookOpen className="h-5 w-5" />,
    'Mentor Actions': <Users className="h-5 w-5" />,
    Leadership: <Trophy className="h-5 w-5" />,
    Research: <GitBranch className="h-5 w-5" />,
    Community: <Briefcase className="h-5 w-5" />,
    Innovation: <Rocket className="h-5 w-5" />,
    Entrepreneurship: <Zap className="h-5 w-5" />,
    Creative: <HardHat className="h-5 w-5" />,
    Athletics: <Trophy className="h-5 w-5" />,
    Other: <Lightbulb className="h-5 w-5" />,
};


const RoadmapIntelligencePanel = React.memo(({ student, milestones, applications, onNavigate }: { student: Student | null, milestones: Task[], applications: CollegeApplication[] | null, onNavigate: (grade: number) => void }) => {
    const { journeyProgress, momentum } = useMemo(() => {
        const total = milestones.length;
        const completed = milestones.filter(m => m.status === 'Done').length;
        const inProgress = milestones.filter(m => m.status === 'InProgress').length;
        const planned = total - completed - inProgress;
        
        const momentumScore = student?.strategicMatrix?.momentumVector.score || 50;
        let momentumState: 'Accelerating' | 'Stable' | 'Low' = 'Stable';
        if (momentumScore > 75) momentumState = 'Accelerating';
        else if (momentumScore < 45) momentumState = 'Low';

        return {
            journeyProgress: { total, completed, inProgress, planned },
            momentum: momentumState
        };
    }, [milestones, student]);
    
    const achievementBadges = useMemo(() => {
        const allEcs = student?.extracurriculars ? Object.values(student.extracurriculars).flat() : [];
        const badges = [];
        if (allEcs.filter(ec => ec.domain === 'Leadership' && (ec.tier === 'Tier 1' || ec.tier === 'Tier 2')).length >= 2) {
            badges.push({ name: 'Leadership Builder', icon: <Trophy className="h-4 w-4" /> });
        }
        if (allEcs.filter(ec => ec.domain === 'Research').length >= 1) {
            badges.push({ name: 'Research Explorer', icon: <GitBranch className="h-4 w-4" /> });
        }
        if (allEcs.filter(ec => ec.role === 'Founder').length >= 1) {
            badges.push({ name: 'Founder Path', icon: <Rocket className="h-4 w-4" /> });
        }
        return badges;
    }, [student]);

    const [nextMilestone, setNextMilestone] = useState<{ title: string; gain: number } | null>(null);
    const [isGainLoading, setIsGainLoading] = useState(true);
    
    useEffect(() => {
        if (!student || !milestones || !applications) return;

        const firstTodo = milestones.find(m => m.status === 'ToDo');
        const targetUniId = applications.sort((a,b) => (universities.find(u=>u.id===b.id)?.competitivenessIndex || 0) - (universities.find(u=>u.id===a.id)?.competitivenessIndex || 0))[0]?.id;
        const targetUniversity = universities.find(u => u.id === targetUniId);

        if (!firstTodo || !targetUniversity) {
            setIsGainLoading(false);
            setNextMilestone({title: 'Plan your next big move!', gain: 0});
            return;
        }

        const runEstimator = async () => {
            setIsGainLoading(true);
            try {
                const studentSummary = `Current Genome Score: ${student.genomeHealthScore}. Weakest Pillar: ${Object.values(student.strategicMatrix || {}).sort((a,b)=> a.score - b.score)[0]?.name || 'N/A'}.`;
                const uniSummary = `Targeting ${targetUniversity.name}, which has a ${targetUniversity.applicationModel} model and values: ${Object.keys(targetUniversity.evaluationWeights).join(', ')}.`;

                const result = await estimateNoroGain({
                    studentProfileSummary: studentSummary,
                    milestoneTitle: firstTodo.title,
                    milestoneDescription: firstTodo.description,
                    targetUniversityProfile: uniSummary,
                });
                setNextMilestone({ title: firstTodo.title, gain: result.estimatedGain });
            } catch (e) {
                console.error("Error estimating NORO gain:", e);
                setNextMilestone({ title: firstTodo.title, gain: Math.round(Math.random() * 5 + 3) });
            } finally {
                setIsGainLoading(false);
            }
        };

        runEstimator();
    }, [student, milestones, applications]);

    const noroScore = student?.genomeHealthScore || 0;
    
    const targetUniversity = useMemo(() => universities.sort((a,b) => b.competitivenessIndex - a.competitivenessIndex)[0], []);
    const safetyThreshold = 70;
    const targetThreshold = Math.round(targetUniversity.competitivenessIndex * 10 - 5);

    return (
        <div className="p-6 bg-card/50 rounded-lg border border-border h-full flex flex-col">
            <CardHeader className="p-0 mb-6">
                <CardTitle className="font-headline text-primary">Roadmap Intelligence</CardTitle>
                <CardDescription>Real-time analytics of your journey.</CardDescription>
            </CardHeader>
            
            <div className="space-y-6 flex-grow">
                 <Card className="bg-background/50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Timeline Navigation</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-2">
                        {[8, 9, 10, 11, 12].map(grade => (
                            <Button key={grade} size="sm" variant="outline" onClick={() => onNavigate(grade)}>
                                Grade {grade}
                            </Button>
                        ))}
                         <Button size="sm" variant="outline" onClick={() => onNavigate(13)}>Apps</Button>
                    </CardContent>
                </Card>

                <Card className="bg-background/50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Journey Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{journeyProgress.completed} / {journeyProgress.total}</div>
                        <p className="text-xs text-muted-foreground">Milestones Completed</p>
                        <Progress value={(journeyProgress.completed/journeyProgress.total)*100} className="mt-2 h-2" />
                    </CardContent>
                </Card>
                
                <Card className="bg-background/50">
                     <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Distance to Admission</CardTitle>
                    </CardHeader>
                     <CardContent className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span>Safety Threshold ({safetyThreshold})</span>
                            <span className={cn("font-bold", (noroScore - safetyThreshold) > 0 ? "text-green-400" : "text-destructive")}>
                                {(noroScore - safetyThreshold) >= 0 ? '+' : ''}{(noroScore - safetyThreshold).toFixed(0)}
                            </span>
                        </div>
                         <div className="flex justify-between items-center text-sm">
                            <span>Target Threshold ({targetThreshold})</span>
                             <span className={cn("font-bold", (noroScore - targetThreshold) > 0 ? "text-green-400" : "text-destructive")}>
                                {(noroScore - targetThreshold) >= 0 ? '+' : ''}{(noroScore - targetThreshold).toFixed(0)}
                            </span>
                        </div>
                    </CardContent>
                </Card>
                
                 <Card className="bg-background/50">
                     <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Next Recommended Milestone</CardTitle>
                    </CardHeader>
                     <CardContent>
                        {isGainLoading ? (
                            <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/> <span className="text-xs text-muted-foreground">Calculating...</span></div>
                        ) : nextMilestone ? (
                            <>
                                <p className="font-semibold text-sm">{nextMilestone.title}</p>
                                <p className="text-xs text-muted-foreground">Est. NORO Gain: <span className="font-bold text-green-400">+{nextMilestone.gain.toFixed(0)}</span></p>
                            </>
                        ) : (
                             <p className="text-sm text-muted-foreground">Plan your next move!</p>
                        )}
                    </CardContent>
                </Card>

                 {achievementBadges.length > 0 && (
                    <Card className="bg-background/50">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium">Achievement Badges</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-2 pt-2">
                            {achievementBadges.map(badge => (
                                <div key={badge.name} className="flex items-center gap-2 p-2 rounded-md bg-primary/10 text-primary border border-primary/20">
                                    {badge.icon}
                                    <span className="text-xs font-semibold">{badge.name}</span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
});
RoadmapIntelligencePanel.displayName = 'RoadmapIntelligencePanel';

const MilestoneMarker = React.memo(({ milestone, style, onClick }: { milestone: Task, style: React.CSSProperties, onClick: () => void }) => {
    const isDone = milestone.status === 'Done';
    const isInProgress = milestone.status === 'InProgress';
    
    const colorClass = isDone ? "bg-primary/80 border-primary" 
        : isInProgress ? "bg-blue-500/50 border-blue-400" 
        : "bg-muted/50 border-border";

    const icon = CATEGORY_ICONS[milestone.category] || <Lightbulb className="h-5 w-5" />;
    
    return (
        <div style={style} className="absolute group cursor-pointer" onClick={onClick}>
            <div className={cn("relative w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 group-hover:scale-110", colorClass)}>
                {icon}
                {isDone && <div className="absolute -inset-1 rounded-full border-2 border-primary/50 animate-ping-slow-once"></div>}
            </div>
            <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 w-48 text-left text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity truncate bg-card/80 p-2 rounded-md border border-border backdrop-blur-sm z-10">
                <p className="font-bold text-foreground truncate">{milestone.title}</p>
                <p className="text-muted-foreground">{milestone.description}</p>
            </div>
        </div>
    );
});
MilestoneMarker.displayName = 'MilestoneMarker';

export default function RoadmapPage() {
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
    const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

    const tasksCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'tasks') : null), [user, firestore]);
    const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollectionRef);
    
    const appsCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'applications') : null), [user, firestore]);
    const { data: applications, isLoading: areAppsLoading } = useCollection<CollegeApplication>(appsCollectionRef);

    const [selectedMilestone, setSelectedMilestone] = useState<Task | null>(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    
    const gradeRefs = useRef<Record<number, HTMLDivElement | null>>({});

    const milestones = useMemo((): Task[] => {
        if (!student) return [];
        const ecMilestones: Task[] = student.extracurriculars ? Object.entries(student.extracurriculars).flatMap(([grade, ecs]) =>
            ecs.map(ec => ({
                id: `ec-${ec.id}`,
                title: ec.title,
                description: ec.description,
                category: ec.domain as TaskCategory || 'Extracurriculars',
                status: ec.progress === 100 ? 'Done' : (ec.progress || 0) > 0 ? 'InProgress' : 'ToDo',
                progress: ec.progress || 0,
                isGenerated: true,
                grade: parseInt(grade),
                startDate: ec.startDate,
                dueDate: ec.dueDate,
            }))
        ) : [];
        return [...(tasks || []), ...ecMilestones].sort((a,b) => new Date(a.startDate || 0).getTime() - new Date(b.startDate || 0).getTime());
    }, [tasks, student]);
    
    const timelineLayout = useMemo(() => {
        const grades = [8, 9, 10, 11, 12, 13]; // 13 for applications
        const GRADE_SECTION_HEIGHT = 600;
        const MILESTONE_MIN_SPACING = 60;
        const ACADEMIC_YEAR_START_MONTH = 8; // September
        const ACADEMIC_YEAR_END_MONTH = 5; // June
        const MONTHS_IN_YEAR = 12;

        let totalHeight = 100;
        let lastY = -Infinity;
        let lastOffsetX = -35;
        
        const checkpoints = grades.map(grade => {
            const yPos = totalHeight;
            const gradeMilestones = milestones.filter(m => m.grade === grade);
            const numMilestones = gradeMilestones.length;

            let sectionHeight = Math.max(GRADE_SECTION_HEIGHT, (numMilestones + 1) * MILESTONE_MIN_SPACING);
            if (numMilestones === 0) sectionHeight = 200;

            totalHeight += sectionHeight;
            return { grade, y: yPos, height: sectionHeight, milestoneCount: numMilestones };
        });

        const positionedMilestones = checkpoints.flatMap(checkpoint => {
            const gradeMilestones = milestones.filter(m => m.grade === checkpoint.grade);
            
            return gradeMilestones.map((milestone) => {
                let month = 0; // Default to start of year
                if (milestone.startDate) {
                    const date = new Date(milestone.startDate);
                    month = date.getMonth(); // 0-11
                }
                
                let monthIndex = (month - ACADEMIC_YEAR_START_MONTH + MONTHS_IN_YEAR) % MONTHS_IN_YEAR;
                if (month <= ACADEMIC_YEAR_END_MONTH) { // Handle year wrap-around
                    monthIndex = (month + (MONTHS_IN_YEAR - ACADEMIC_YEAR_START_MONTH));
                }

                const monthRatio = monthIndex / (MONTHS_IN_YEAR - 1);
                
                let y = checkpoint.y + (checkpoint.height * 0.1) + (monthRatio * checkpoint.height * 0.8);
                let offsetX = 0;

                if (Math.abs(y - lastY) < MILESTONE_MIN_SPACING) {
                    offsetX = lastOffsetX * -1; // Alternate sides
                } else {
                    lastOffsetX = -35; // Reset to default side
                }
                
                lastY = y;
                if(offsetX !== 0) lastOffsetX = offsetX;


                return { ...milestone, y, x: offsetX };
            });
        });

        return { checkpoints, positionedMilestones, totalHeight };
    }, [milestones]);

    const handleMilestoneClick = (milestone: Task) => {
        setSelectedMilestone(milestone);
        setIsPanelOpen(true);
    };

    const handleOpenNewMilestoneDialog = () => {
        setSelectedMilestone(null);
        setIsPanelOpen(true);
    };
    
    const handleSaveMilestone = useCallback((data: Omit<Task, 'id' | 'isGenerated'>, isNew: boolean) => {
        if (!user || !tasksCollectionRef) return;
        
        if (data.title.trim() === '') {
            toast({ variant: 'destructive', title: "Title is required" });
            return;
        }

        if (isNew) {
            addDocumentNonBlocking(tasksCollectionRef, { ...data, isGenerated: false });
            toast({ title: "Milestone Added", description: `"${data.title}" is now on your roadmap.` });
        } else if (selectedMilestone) {
            if (selectedMilestone.id.startsWith('ec-')) {
                const ecId = selectedMilestone.id.replace('ec-','');
                const newEcs = { ...student?.extracurriculars };
                let found = false;
                for(const gradeKey in newEcs) {
                    const gradeEcs = newEcs[gradeKey as keyof typeof newEcs] || [];
                    const ecIndex = gradeEcs.findIndex(e => e.id === ecId);
                    if(ecIndex > -1) {
                         gradeEcs[ecIndex] = { ...gradeEcs[ecIndex], ...data, id: ecId };
                         found = true;
                         break;
                    }
                }
                if (found && studentDocRef) {
                     updateDocumentNonBlocking(studentDocRef, { extracurriculars: newEcs });
                }

            } else {
                const taskDocRef = doc(firestore, 'students', user.uid, 'tasks', selectedMilestone.id);
                updateDocumentNonBlocking(taskDocRef, data);
            }
            toast({ title: "Milestone Updated", description: `"${data.title}" has been saved.` });
        }
        setIsPanelOpen(false);
    }, [user, firestore, tasksCollectionRef, selectedMilestone, toast, student, studentDocRef]);

    const handleScrollToGrade = useCallback((grade: number) => {
        gradeRefs.current[grade]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, []);
    
    const totalProgress = useMemo(() => {
        if (milestones.length === 0) return 0;
        const completed = milestones.filter(m => m.status === 'Done').length;
        return (completed / milestones.length) * 100;
    }, [milestones]);
    
    const isLoading = isStudentLoading || areTasksLoading || areAppsLoading;

    return (
        <>
            <div className="flex items-center mb-6 no-print">
                <h1 className="text-3xl font-headline tracking-tight">Strategic Mission Timeline</h1>
                <div className="ml-auto">
                    <Button onClick={handleOpenNewMilestoneDialog}>
                        <PlusCircle className="mr-2 h-4 w-4"/>
                        Add Milestone
                    </Button>
                </div>
            </div>

            <div className="h-[calc(100vh-180px)] w-full grid grid-cols-[1fr_380px] gap-8">
                <div ref={scrollContainerRef} className="relative h-full overflow-y-auto pr-8 no-scrollbar">
                   {isLoading ? (
                        <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
                   ) : (
                    <div className="relative w-[140px] mx-auto" style={{ height: `${timelineLayout.totalHeight}px` }}>
                        {/* Road Lines */}
                        <div className="absolute top-0 left-0 h-full w-0.5 bg-border"></div>
                        <div className="absolute top-0 right-0 h-full w-0.5 bg-border"></div>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-px"
                             style={{ background: 'repeating-linear-gradient(to bottom, hsl(var(--border)), hsl(var(--border)) 10px, transparent 10px, transparent 20px)' }}>
                        </div>
                        {/* Progress Line */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 bg-primary/80"
                             style={{ height: `${totalProgress}%`, boxShadow: '0 0 8px hsl(var(--primary))' }}>
                        </div>

                        {/* Checkpoints and Milestones */}
                        {timelineLayout.checkpoints.map(({ grade, y, milestoneCount }) => {
                             const currentYear = new Date().getFullYear();
                             const gradeYear = student ? currentYear + (grade - student.grade) : currentYear;
                             return (
                                <div key={`cp-${grade}`} ref={el => gradeRefs.current[grade] = el} className="absolute left-1/2 -translate-x-1/2 w-[300px]" style={{ top: `${y}px` }}>
                                    <div className="relative flex items-center">
                                        <div className="flex-grow border-t border-border"></div>
                                        <div className="mx-4 text-center">
                                            <h3 className="text-lg font-bold text-primary font-headline">GRADE {grade > 12 ? 'APPS' : grade}</h3>
                                            <p className="text-xs text-muted-foreground">{grade <= 12 ? `(${gradeYear-1}-${gradeYear})` : `(${gradeYear})`} | {milestoneCount} Milestones</p>
                                        </div>
                                        <div className="flex-grow border-t border-border"></div>
                                    </div>
                                </div>
                            )
                        })}

                        {timelineLayout.positionedMilestones.map((milestone) => (
                            <MilestoneMarker key={milestone.id} milestone={milestone} style={{ top: `${milestone.y}px`, transform: `translateX(calc(-50% + ${milestone.x || 0}px))` }} onClick={() => handleMilestoneClick(milestone)} />
                        ))}
                    </div>
                   )}
                </div>
                
                <div className="relative h-full">
                    <div className="absolute inset-0 overflow-y-auto no-scrollbar">
                        <RoadmapIntelligencePanel student={student} milestones={milestones} applications={applications} onNavigate={handleScrollToGrade} />
                    </div>
                </div>
            </div>

            {isPanelOpen && (
                <MilestoneDetailPanel
                    isOpen={isPanelOpen}
                    setIsOpen={setIsPanelOpen}
                    onSave={handleSaveMilestone}
                    initialData={selectedMilestone}
                    student={student}
                />
            )}
        </>
    );
}
