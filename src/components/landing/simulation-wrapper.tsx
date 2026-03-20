

'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Lightbulb, Check, PlusCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { CURATED_ECS, EC_DOMAINS, ECDomain } from '@/lib/ec-data';
import type { CuratedEC } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';

// --- Configuration for Dynamic Simulation ---
type Curriculum = 'US_GPA' | 'IB_DP' | 'IB_MYP' | 'CBSE' | 'ICSE' | 'Cambridge_A_Levels' | 'Cambridge_IGCSE';
const CURRICULUM_CONFIG: Record<Curriculum, { label: string; type: 'gpa' | 'percentage' | 'absolute'; maxScore: number; rigorOptions: string[] }> = {
  US_GPA: { label: 'US High School (GPA)', type: 'gpa', maxScore: 4.0, rigorOptions: ['Standard', 'Advanced', 'AP Heavy'] },
  IB_DP: { label: 'IB Diploma (Predicted)', type: 'absolute', maxScore: 45, rigorOptions: ['Standard DP', '3 HL Subjects', '4 HL Subjects'] },
  IB_MYP: { label: 'IB MYP (Grade 10)', type: 'absolute', maxScore: 56, rigorOptions: ['Standard MYP', 'Extended ePortfolio'] },
  CBSE: { label: 'CBSE (Grade 10/12)', type: 'percentage', maxScore: 100, rigorOptions: ['Core Subjects', 'With 6th Subject', 'Advanced Stream'] },
  ICSE: { label: 'ICSE (Grade 10)', type: 'percentage', maxScore: 100, rigorOptions: ['6 Subjects', '7 Subjects'] },
  Cambridge_A_Levels: { label: 'Cambridge A-Levels', type: 'percentage', maxScore: 100, rigorOptions: ['3 A-Levels', '4 A-Levels', 'All A*'] },
  Cambridge_IGCSE: { label: 'Cambridge IGCSE', type: 'percentage', maxScore: 100, rigorOptions: ['8 Subjects', '9+ Subjects'] },
};
type Exam = 'SAT' | 'ACT' | 'CLAT' | 'None';
const EXAM_CONFIG: Record<Exam, { min: number; max: number; placeholder: string }> = {
  SAT: { min: 400, max: 1600, placeholder: '1450' },
  ACT: { min: 1, max: 36, placeholder: '32' },
  CLAT: { min: 0, max: 120, placeholder: '90' },
  None: { min: 0, max: 0, placeholder: 'Score' },
};
const collegeThresholds = {
    "STEM_Elite": { academicRigor: 95, intellectualCuriosity: 92, ecDepth: 80, impactLeadership: 75, narrativeCohesion: 85 },
    "Liberal_Arts_Elite": { academicRigor: 90, intellectualCuriosity: 80, ecDepth: 75, impactLeadership: 85, narrativeCohesion: 95 },
};

// --- Helper & Logic Functions ---
const normalizeScore = (score: number, maxScore: number, minScore: number = 0) => {
  if (maxScore - minScore === 0) return 0;
  return ((score - minScore) / (maxScore - minScore)) * 100;
};

// --- Custom EC Dialog Component ---
type CustomECFormData = {
  title: string;
  description: string;
  domain: ECDomain;
  role: 'Member' | 'Leader' | 'Founder';
  impactScale: 'Local' | 'State' | 'National' | 'International';
  duration: 'Short-term (<1 year)' | 'Medium-term (1-2 years)' | 'Long-term (3+ years)';
};

function CustomECDialog({ isOpen, setIsOpen, onAdd }: { isOpen: boolean, setIsOpen: (open: boolean) => void, onAdd: (data: CustomECFormData) => void }) {
    const [formData, setFormData] = useState<CustomECFormData>({
        title: '',
        description: '',
        domain: 'Other',
        role: 'Member',
        impactScale: 'Local',
        duration: 'Short-term (<1 year)',
    });

    const handleChange = (field: keyof CustomECFormData, value: string) => {
        setFormData(prev => ({...prev, [field]: value}));
    }

    const handleSubmit = () => {
        if (!formData.title) return; // Basic validation
        onAdd(formData);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Custom Activity</DialogTitle>
                    <DialogDescription>
                        Provide details about your activity so we can estimate its impact for the simulation.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="custom-title">Activity Title</Label>
                        <Input id="custom-title" value={formData.title} onChange={e => handleChange('title', e.target.value)} placeholder="e.g., Volunteered at XYZ NGO" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="custom-desc">Short Description (optional)</Label>
                        <Textarea id="custom-desc" value={formData.description} onChange={e => handleChange('description', e.target.value)} placeholder="What did you do? e.g., Taught English to underprivileged children." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Domain</Label>
                            <Select value={formData.domain} onValueChange={(v: ECDomain) => handleChange('domain', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {EC_DOMAINS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Your Role</Label>
                            <Select value={formData.role} onValueChange={(v: CustomECFormData['role']) => handleChange('role', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Member">Member / Participant</SelectItem>
                                    <SelectItem value="Leader">Leader / Captain / Editor</SelectItem>
                                    <SelectItem value="Founder">Founder</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                            <Label>Scale of Impact</Label>
                             <Select value={formData.impactScale} onValueChange={(v: CustomECFormData['impactScale']) => handleChange('impactScale', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Local">Local / School</SelectItem>
                                    <SelectItem value="State">State / Regional</SelectItem>
                                    <SelectItem value="National">National</SelectItem>
                                    <SelectItem value="International">International</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="space-y-2">
                            <Label>Time Commitment</Label>
                             <Select value={formData.duration} onValueChange={(v: CustomECFormData['duration']) => handleChange('duration', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Short-term (<1 year)">Short-term (&lt;1 year)</SelectItem>
                                    <SelectItem value="Medium-term (1-2 years)">Medium-term (1-2 years)</SelectItem>
                                    <SelectItem value="Long-term (3+ years)">Long-term (3+ years)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
                 <Button onClick={handleSubmit} className="w-full">Add Activity to Simulation</Button>
            </DialogContent>
        </Dialog>
    )
}

export default function SimulationWrapper() {
    const [selectedCurriculum, setSelectedCurriculum] = useState<Curriculum>('US_GPA');
    const [scoreValue, setScoreValue] = useState<string>('3.5');
    const [rigor, setRigor] = useState<string>('Advanced');
    const [exam, setExam] = useState<Exam>('SAT');
    const [examScore, setExamScore] = useState<string>('1450');
    const [intendedMajor, setIntendedMajor] = useState('Computer Science');
    const [selectedECs, setSelectedECs] = useState<CuratedEC[]>([]);
    const [lastImpact, setLastImpact] = useState<{ title: string; change: Record<string, number> } | null>(null);
    const impactTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [ecSearch, setEcSearch] = useState('');
    const [isCustomEcDialogOpen, setIsCustomEcDialogOpen] = useState(false);

    // New states for animation
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisStep, setAnalysisStep] = useState(0);
    const analysisSteps = [
        "Analyzing academic rigor...",
        "Evaluating extracurricular depth...",
        "Running cohort comparison...",
        "Finalizing matrix...",
    ];

    const currentCurriculum = CURRICULUM_CONFIG[selectedCurriculum];

    const filteredEcs = useMemo(() => {
        if (!ecSearch) return CURATED_ECS;
        return CURATED_ECS.filter(ec => ec.title.toLowerCase().includes(ecSearch.toLowerCase()));
    }, [ecSearch]);
    
    useEffect(() => {
        setRigor(currentCurriculum.rigorOptions[0]);
        if (currentCurriculum.type === 'gpa') {
            setScoreValue('3.5');
        } else if (currentCurriculum.type === 'percentage') {
            setScoreValue('85');
        } else {
            setScoreValue('');
        }
    }, [selectedCurriculum, currentCurriculum]);

    useEffect(() => {
        if (exam === 'SAT') setExamScore('1450');
        else if (exam === 'ACT') setExamScore('32');
        else if (exam === 'CLAT') setExamScore('90');
        else if (exam === 'None') setExamScore('');
    }, [exam]);

    const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setScoreValue(e.target.value);
    };

    const handleScoreBlur = () => {
        const max = currentCurriculum.maxScore;
        let currentScore = currentCurriculum.type === 'gpa' ? parseFloat(scoreValue) : parseInt(scoreValue, 10);
        
        if (isNaN(currentScore)) {
            return;
        }

        if (currentScore > max) {
            setScoreValue(String(max));
        }
    };

    const handleExamScoreBlur = () => {
        if (exam === 'None' || examScore === '') return;
        const config = EXAM_CONFIG[exam];
        let currentScore = parseInt(examScore, 10) || 0;

        if (currentScore < config.min) {
            currentScore = config.min;
        } else if (currentScore > config.max) {
            currentScore = config.max;
        }
        setExamScore(String(currentScore));
    };
    
     const handleExamScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setExamScore(e.target.value);
    };


    // Core simulation logic (with improved scaling)
    const calculateDimensionScores = (ecs = selectedECs) => {
        const normalizedBaseScore = normalizeScore(parseFloat(scoreValue) || 0, currentCurriculum.maxScore);
        let normalizedExamScore = 60;
        if (exam !== 'None' && examScore) {
            const examConfig = EXAM_CONFIG[exam];
            const scoreAsNumber = parseInt(examScore, 10) || 0;
            normalizedExamScore = normalizeScore(scoreAsNumber, examConfig.max, examConfig.min);
        }
        const rigorWeights: Record<string, number> = { 'Standard': 0, 'Advanced': 5, 'AP Heavy': 10, 'Core Subjects': 2, 'With 6th Subject': 5, 'Advanced Stream': 8, 'Standard DP': 3, '3 HL Subjects': 7, '4 HL Subjects': 12, '3 A-Levels': 5, '4 A-Levels': 10, 'All A*': 15, 'Standard MYP': 2, 'Extended ePortfolio': 6, '8 Subjects': 3, '9+ Subjects': 6 };
        const rigorBonus = rigorWeights[rigor] || 0;
        const academicRigor = Math.min(100, (0.75 * normalizedBaseScore) + (0.25 * normalizedExamScore) + rigorBonus);

        let totalImpactScore = 0, totalDepthScore = 0, totalNarrativeScore = 0, totalCuriosityScore = 0;
        const impactScaleMap = { 'Local': 1, 'State': 1.5, 'National': 2, 'International': 2.5 };
        
        ecs.forEach(ec => {
            const baseScore = ((4 - ec.tier) * 4) + (ec.selectivity / 2);
            
            totalImpactScore += baseScore * (ec.leadership / 2) * impactScaleMap[ec.impactScale];
            totalDepthScore += baseScore * (ec.duration / 2);
            totalCuriosityScore += baseScore * (ec.initiative / 2);

            if ((ec.domain === 'STEM' || ec.domain === 'Academic Distinction') && (intendedMajor.toLowerCase().includes('science') || intendedMajor.toLowerCase().includes('engineer'))) {
                totalNarrativeScore += baseScore * 1.5;
            } else if ((ec.domain === 'Business & Economics') && (intendedMajor.toLowerCase().includes('business') || intendedMajor.toLowerCase().includes('econ'))) {
                totalNarrativeScore += baseScore * 1.5;
            } else {
                 totalNarrativeScore += baseScore * 0.3; 
            }
        });
        
        const sumOfBaseScores = ecs.reduce((sum, ec) => sum + ((4 - ec.tier) * 4) + (ec.selectivity / 2), 0) || 1;
        const narrativeFit = totalNarrativeScore / sumOfBaseScores;
        
        const impactLeadership = Math.min(100, 20 + (totalImpactScore / 4500) * 80);
        const ecDepth = Math.min(100, 20 + (totalDepthScore / 3500) * 80);
        const narrativeCohesion = Math.min(100, 30 + (Math.max(0, narrativeFit - 1) * 60));
        const intellectualCuriosity = Math.min(100, 20 + (totalCuriosityScore / 4000) * 80);
        
        return { academicRigor, impactLeadership, ecDepth, narrativeCohesion, intellectualCuriosity };
    };

    const [dimensions, setDimensions] = useState(() => calculateDimensionScores());

    const simulationInputs = useMemo(() => ({
        scoreValue, selectedCurriculum, rigor, exam, examScore, selectedECs, intendedMajor
    }), [scoreValue, selectedCurriculum, rigor, exam, examScore, selectedECs, intendedMajor]);

    useEffect(() => {
        setIsAnalyzing(true);
        setAnalysisStep(0);

        const stepInterval = setInterval(() => {
            setAnalysisStep(prev => {
                if (prev < analysisSteps.length - 1) {
                    return prev + 1;
                }
                clearInterval(stepInterval);
                return prev;
            });
        }, 500); 

        const analysisTimeout = setTimeout(() => {
            const newScores = calculateDimensionScores(simulationInputs.selectedECs);
            setDimensions(newScores);
            setIsAnalyzing(false);
        }, 2000); 

        return () => {
            clearInterval(stepInterval);
            clearTimeout(analysisTimeout);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [simulationInputs]);


    const handleSelectEC = (ec: CuratedEC) => {
        const isSelected = selectedECs.some(e => e.id === ec.id);
        
        let newSelection;
        let oldScores = calculateDimensionScores();
        
        if (isSelected) {
            newSelection = selectedECs.filter(e => e.id !== ec.id);
        } else {
            newSelection = [...selectedECs, ec];
        }

        setSelectedECs(newSelection);
        let newScores = calculateDimensionScores(newSelection);
        
        if (!isSelected) {
            const change = {
                impactLeadership: Math.round(newScores.impactLeadership - oldScores.impactLeadership),
                ecDepth: Math.round(newScores.ecDepth - oldScores.ecDepth),
                narrativeCohesion: Math.round(newScores.narrativeCohesion - oldScores.narrativeCohesion),
                intellectualCuriosity: Math.round(newScores.intellectualCuriosity - oldScores.intellectualCuriosity),
            };
            const filteredChange = Object.fromEntries(Object.entries(change).filter(([, val]) => val > 0));

            setLastImpact({ title: ec.title, change: filteredChange });
            if (impactTimeoutRef.current) clearTimeout(impactTimeoutRef.current);
            impactTimeoutRef.current = setTimeout(() => setLastImpact(null), 4000);
        }
    };
    
    const handleAddCustomEC = (customEcData: CustomECFormData) => {
        const tierMap: Record<CustomECFormData['impactScale'], number> = { 'International': 1, 'National': 1, 'State': 2, 'Local': 3 };
        const leadershipMap: Record<CustomECFormData['role'], number> = { 'Founder': 10, 'Leader': 7, 'Member': 2 };
        const durationMap: Record<CustomECFormData['duration'], number> = { 'Long-term (3+ years)': 9, 'Medium-term (1-2 years)': 6, 'Short-term (<1 year)': 3 };
        const initiativeMap: Record<CustomECFormData['role'], number> = { 'Founder': 10, 'Leader': 5, 'Member': 2 };
        const selectivityMap: Record<number, number> = { 1: 8, 2: 6, 3: 4, 4: 2 };

        const newTier = tierMap[customEcData.impactScale] || 4;

        const newEc: CuratedEC = {
            id: `custom-${Date.now()}`,
            title: customEcData.title,
            domain: customEcData.domain,
            tier: newTier as CuratedEC['tier'],
            selectivity: selectivityMap[newTier] || 2,
            impactScale: customEcData.impactScale,
            leadership: leadershipMap[customEcData.role] || 1,
            duration: durationMap[customEcData.duration] || 1,
            initiative: initiativeMap[customEcData.role] || 1,
        };

        handleSelectEC(newEc); 
        setIsCustomEcDialogOpen(false);
    };

    const targetProfile = intendedMajor.toLowerCase().includes('science') || intendedMajor.toLowerCase().includes('engineer') 
        ? collegeThresholds.STEM_Elite
        : collegeThresholds.Liberal_Arts_Elite;

    const radarData = useMemo(() => [
        { subject: 'Academics', student: dimensions.academicRigor, threshold: targetProfile.academicRigor, fullMark: 100 },
        { subject: 'Curiosity', student: dimensions.intellectualCuriosity, threshold: targetProfile.intellectualCuriosity, fullMark: 100 },
        { subject: 'Narrative', student: dimensions.narrativeCohesion, threshold: targetProfile.narrativeCohesion, fullMark: 100 },
        { subject: 'Impact', student: dimensions.impactLeadership, threshold: targetProfile.impactLeadership, fullMark: 100 },
        { subject: 'EC Depth', student: dimensions.ecDepth, threshold: targetProfile.ecDepth, fullMark: 100 },
    ], [dimensions, targetProfile]);

    const weaknessToActionableInsight: Record<string, string> = {
        Academics: "Your academic score is the largest gap. Focus on improving grades or increasing course rigor to see the biggest impact.",
        Curiosity: "Top schools look for intellectual vitality. Pursuing an independent project or research shows you're a self-starter.",
        Narrative: "Your profile lacks a clear story. Align your activities with your intended major to create a compelling narrative.",
        Impact: "Admissions officers want to see your influence. Seek leadership roles or start a new initiative to scale your impact.",
        'EC Depth': "Your activities are broad but lack depth. Committing long-term to one or two key activities is more powerful than many short-term ones.",
        None: "Your profile is well-balanced against the benchmark. Focus on maintaining your strengths and polishing your application essays."
    };
    
    const analysis = useMemo(() => {
        const gaps = radarData.map(d => ({ name: d.subject, gap: Math.max(0, d.threshold - d.student) })).filter(g => g.gap > 0);
        const totalGap = gaps.reduce((sum, g) => sum + g.gap, 0);
        const maxPossibleGap = radarData.reduce((sum, d) => sum + d.threshold, 0);
        gaps.sort((a, b) => b.gap - a.gap);

        const primaryWeakness = gaps.length > 0 ? gaps[0].name : "None";
        const weaknessInsight = weaknessToActionableInsight[primaryWeakness];

        return {
            gapIntensity: maxPossibleGap > 0 ? Math.round((totalGap / maxPossibleGap) * 100) : 0,
            primaryWeakness: primaryWeakness,
            weaknessInsight: weaknessInsight
        };
    }, [radarData]);

    return (
        <>
            <Card className="container mx-auto bg-card/50 border-white/10 p-0 backdrop-blur-sm [background:radial-gradient(125%_125%_at_50%_10%,hsl(var(--background))_40%,hsl(var(--primary)/0.05)_100%)]">
                <div className="grid md:grid-cols-2">
                    <div className="p-8 border-r border-white/10">
                        <CardTitle className="font-headline text-2xl">Simulate Your Profile</CardTitle>
                        <div className="space-y-6 mt-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Academic System</Label>
                                    <Select value={selectedCurriculum} onValueChange={(v) => setSelectedCurriculum(v as Curriculum)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(CURRICULUM_CONFIG).map(([key, value]) => (
                                                <SelectItem key={key} value={key}>{value.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Course Rigor</Label>
                                    <Select value={rigor} onValueChange={(v) => setRigor(v)}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {currentCurriculum.rigorOptions.map(opt => (
                                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label>{currentCurriculum.type === 'gpa' ? `GPA: ${parseFloat(scoreValue).toFixed(2)}` : 'Predicted Score'}</Label>
                                {currentCurriculum.type === 'gpa' ? (
                                    <Input type="range" value={scoreValue} onChange={handleScoreChange} max={currentCurriculum.maxScore} step={0.05} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#F8C267]" />
                                ) : (
                                    <Input type="number" value={scoreValue} onChange={handleScoreChange} onBlur={handleScoreBlur} placeholder={`Score out of ${currentCurriculum.maxScore}`} max={currentCurriculum.maxScore} min={0} />
                                )}
                            </div>
                            
                            <div>
                                <Label className="text-base">Optional Exams</Label>
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <div className="space-y-2">
                                        <Select value={exam} onValueChange={(v: Exam) => setExam(v)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {Object.keys(EXAM_CONFIG).map(ex => (
                                                    <SelectItem key={ex} value={ex}>{ex}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Input
                                          type="number"
                                          value={examScore}
                                          onChange={handleExamScoreChange}
                                          onBlur={handleExamScoreBlur}
                                          disabled={exam === 'None'}
                                          placeholder={EXAM_CONFIG[exam].placeholder}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="intendedMajor">Intended Major</Label>
                                <Input id="intendedMajor" value={intendedMajor} onChange={e => setIntendedMajor(e.target.value)} placeholder="e.g., Computer Science" />
                            </div>
                            
                            <div className="space-y-2">
                                <Label>Extracurricular Impact Builder</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="w-full justify-start font-normal h-auto min-h-11 text-left">
                                            <div className="flex flex-wrap gap-1">
                                                {selectedECs.length > 0 ? selectedECs.map(ec => (
                                                    <Badge key={ec.id} variant="secondary" className="bg-primary/20 text-primary-foreground">{ec.title}</Badge>
                                                )) : <span className="text-muted-foreground">Add activities...</span>}
                                            </div>
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <div className="p-2 border-b">
                                            <Input 
                                                placeholder="Search for an activity..." 
                                                value={ecSearch}
                                                onChange={(e) => setEcSearch(e.target.value)}
                                            />
                                        </div>
                                        <ScrollArea className="h-[300px]">
                                            <div className="p-2 space-y-1">
                                            {filteredEcs.length > 0 ? filteredEcs.map((ec: CuratedEC) => {
                                                const isSelected = selectedECs.some(s => s.id === ec.id);
                                                return (
                                                    <div
                                                        key={ec.id}
                                                        onClick={() => handleSelectEC(ec)}
                                                        className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-accent"
                                                    >
                                                        {isSelected ? (
                                                            <Check className="h-4 w-4 text-primary shrink-0" />
                                                        ) : (
                                                            <PlusCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                                                        )}
                                                        <span className="text-sm flex-grow">{ec.title}</span>
                                                    </div>
                                                );
                                            }) : <p className="text-center text-sm text-muted-foreground py-4">No results found.</p>}
                                            </div>
                                        </ScrollArea>
                                        <div className="p-2 border-t">
                                            <Button variant="link" className="w-full h-auto py-2 text-sm" onClick={() => setIsCustomEcDialogOpen(true)}>
                                                Can't find your activity? Add a custom one.
                                            </Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-8 relative">
                        <CardTitle className="font-headline text-2xl">Competitiveness Matrix</CardTitle>
                        <div className="h-[300px] mt-8">
                             <AnimatePresence>
                                {isAnalyzing && (
                                    <motion.div
                                        key="analyzer"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-card/50 backdrop-blur-sm rounded-lg"
                                    >
                                        <div className="w-full px-8 space-y-2">
                                            {analysisSteps.map((step, index) => (
                                                <AnimatePresence key={index}>
                                                    {analysisStep >= index && (
                                                        <motion.p
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ duration: 0.3, delay: 0.1 }}
                                                            className="text-lg text-center text-primary flex items-center justify-center gap-2"
                                                        >
                                                            <Loader2 className="h-4 w-4 animate-spin"/> {step}
                                                        </motion.p>
                                                    )}
                                                </AnimatePresence>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                    <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
                                    <PolarAngleAxis dataKey="subject" stroke="#B2A89F" />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                    <Radar name="Top 20 Threshold" dataKey="threshold" stroke="#144552" fill="#144552" fillOpacity={0.4} />
                                    <Radar name="Your Profile" dataKey="student" stroke="#F8C267" fill="#F8C267" fillOpacity={0.7} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0A0A0D', border: '1px solid #F8C26780', borderRadius: '0.5rem' }}/>
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-8 space-y-4">
                            <Card className="bg-background/50 border-white/10 p-4">
                                <CardHeader className='p-0'>
                                    <CardTitle className="text-lg font-headline flex items-center gap-2">
                                        <Lightbulb className="h-5 w-5 text-primary"/>
                                        Strategy Intelligence
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="mt-2 space-y-3 text-sm p-0">
                                    <div>
                                        <p className="font-semibold text-red-400">Primary Gap Identified:</p>
                                        <p className="text-white/90">{analysis.primaryWeakness}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-green-400">Recommended Action:</p>
                                        <p className="text-white/90">{analysis.weaknessInsight}</p>
                                    </div>
                                </CardContent>
                            </Card>
                            <Button asChild className="w-full bg-[#F8C267] text-black hover:bg-[#F8C267]/90 h-12 text-base">
                                <Link href="/login/student">Unlock Full Strategy</Link>
                            </Button>
                        </div>
                        <AnimatePresence>
                        {lastImpact && (
                            <motion.div
                                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                                className="absolute bottom-24 right-8 w-64 p-4 rounded-lg shadow-2xl bg-teal-950/90 border border-teal-500/50 backdrop-blur-md"
                            >
                                <p className="font-bold text-teal-300 text-base">✨ Impact Detected</p>
                                <p className="text-sm text-white/90 mt-1 truncate">Added "{lastImpact.title}"</p>
                                <div className="mt-2 text-xs space-y-0.5">
                                    {Object.entries(lastImpact.change).map(([key, value]) => (
                                        <p key={key} className="text-green-400">+{value} {key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                        </AnimatePresence>
                    </div>
                </div>
            </Card>
            <CustomECDialog 
                isOpen={isCustomEcDialogOpen}
                setIsOpen={setIsCustomEcDialogOpen}
                onAdd={handleAddCustomEC}
            />
        </>
    )
}
