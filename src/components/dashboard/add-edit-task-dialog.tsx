
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetClose, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import type { Task, TaskStatus, TaskCategory, Student } from '@/lib/types';
import { Separator } from '../ui/separator';
import { Zap, Trophy, Brain } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '../ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export const MilestoneDetailPanel = ({ isOpen, setIsOpen, onSave, initialData, student }: { isOpen: boolean; setIsOpen: (open: boolean) => void; onSave: (data: Omit<Task, 'id' | 'isGenerated'>, isNew: boolean) => void; initialData?: Task | null; student: Student | null;}) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<TaskCategory>('Other');
    const [progress, setProgress] = useState(0);
    const [currentGrade, setCurrentGrade] = useState<number>(9);
    const [duration, setDuration] = useState('');
    const [impact, setImpact] = useState<'Low' | 'Medium' | 'High'>('Medium');
    const [isMultiYear, setIsMultiYear] = useState(false);
    const [differentiation, setDifferentiation] = useState('');
    const [startDate, setStartDate] = useState<Date | undefined>();
    const [dueDate, setDueDate] = useState<Date | undefined>();
    
    // NORO contributions are simulated for display
    const noroContribution = useMemo(() => {
        if (!initialData) return { leadership: 4, impact: 2, differentiation: 1 };
        return initialData.noroContribution || { 
            leadership: (initialData.impact === 'High' ? 12 : 5) + (Math.random()*5),
            impact: (initialData.progress/10) + (Math.random()*3),
            differentiation: (initialData.isMultiYear ? 8 : 2) + (Math.random()*2),
        }
    }, [initialData]);

    useEffect(() => {
        if (initialData && isOpen) {
            setTitle(initialData.title);
            setDescription(initialData.description || '');
            setProgress(initialData.progress || 0);
            setCategory(initialData.category || 'Other');
            setCurrentGrade(initialData.grade || 9);
            setDuration(initialData.duration || '');
            setImpact(initialData.impact || 'Medium');
            setIsMultiYear(initialData.isMultiYear || false);
            setDifferentiation(initialData.differentiation || '');
            setStartDate(initialData.startDate ? new Date(initialData.startDate) : undefined);
            setDueDate(initialData.dueDate ? new Date(initialData.dueDate) : undefined);
        } else if (isOpen) {
            // Reset for new milestone
            setTitle('');
            setDescription('');
            setCategory('Other');
            setProgress(0);
            setDuration('');
            setImpact('Medium');
            setIsMultiYear(false);
            setDifferentiation('');
            setCurrentGrade(student?.grade || 9);
            setStartDate(undefined);
            setDueDate(undefined);
        }
    }, [initialData, isOpen, student]);

    const handleSave = () => {
        const finalCategory = category;
        const newStatus: TaskStatus = progress === 100 ? 'Done' : progress > 0 ? 'InProgress' : 'ToDo';
        
        onSave(
            { 
                title, 
                description, 
                category: finalCategory, 
                status: newStatus, 
                progress, 
                grade: currentGrade, 
                duration, 
                impact, 
                isMultiYear, 
                differentiation,
                startDate: startDate?.toISOString(),
                dueDate: dueDate?.toISOString()
            }, 
            !initialData
        );
        setIsOpen(false);
    };

    const categories: TaskCategory[] = ["Leadership", "Research", "Community", "Academics", "Innovation", "Entrepreneurship", "Creative", "Athletics", "Other"];

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetContent className="w-[450px] sm:w-[540px] bg-card/90 backdrop-blur-lg border-l-border overflow-y-auto">
                <SheetHeader>
                    <SheetTitle className="font-headline text-primary text-2xl">{initialData ? 'Edit Strategic Milestone' : 'Add New Strategic Milestone'}</SheetTitle>
                    <SheetDescription>A milestone is a significant goal or achievement on your roadmap.</SheetDescription>
                </SheetHeader>
                <div className="space-y-4 py-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Milestone Title</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Win State-Level Debate Championship" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select value={category} onValueChange={(v: TaskCategory) => setCategory(v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Grade</Label>
                            <Select value={String(currentGrade)} onValueChange={(v) => setCurrentGrade(Number(v))}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {[8,9,10,11,12].map(g => <SelectItem key={g} value={String(g)}>{g}th Grade</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Start Date</Label>
                             <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                         <div className="space-y-2">
                            <Label>End Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description & Measurable Goals</Label>
                        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="My goal is to secure a top 3 position by mastering cross-examination techniques." />
                    </div>

                    <Separator />

                    <div className="space-y-4">
                        <h4 className="font-semibold text-muted-foreground">Strategic Details</h4>
                         <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Impact Level</Label>
                                <Select value={impact} onValueChange={(v: 'Low' | 'Medium' | 'High') => setImpact(v)}>
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Low">Low (Personal/Club)</SelectItem>
                                        <SelectItem value="Medium">Medium (School/Community)</SelectItem>
                                        <SelectItem value="High">High (State/National)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Duration</Label>
                                <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g., 3 months, All year" />
                            </div>
                        </div>

                         <div className="flex items-center space-x-2 pt-2">
                            <Switch id="is-multi-year" checked={isMultiYear} onCheckedChange={setIsMultiYear} />
                            <Label htmlFor="is-multi-year">This is a multi-year milestone</Label>
                        </div>

                         {isMultiYear && (
                            <div className="space-y-2">
                                <Label htmlFor="differentiation">Growth Trajectory (for multi-year milestones)</Label>
                                <Textarea id="differentiation" value={differentiation} onChange={(e) => setDifferentiation(e.target.value)} placeholder="e.g., Year 1: Member. Year 2: Captain. Year 3: Mentor." />
                            </div>
                        )}
                        
                        <div className="space-y-2">
                            <Label>Progress: {progress}%</Label>
                            <Slider value={[progress]} onValueChange={(v) => setProgress(v[0])} max={100} step={10} />
                        </div>
                    </div>
                     <Separator />
                     <div className="space-y-3">
                         <h4 className="font-semibold text-muted-foreground">NORO Contribution (Estimated)</h4>
                         <div className="flex items-center justify-around text-center">
                            <div className="space-y-1">
                                <Trophy className="h-6 w-6 text-primary mx-auto"/>
                                <p className="text-xl font-bold text-primary">+{noroContribution.leadership.toFixed(1)}</p>
                                <p className="text-xs text-muted-foreground">Leadership</p>
                            </div>
                             <div className="space-y-1">
                                <Zap className="h-6 w-6 text-primary mx-auto"/>
                                <p className="text-xl font-bold text-primary">+{noroContribution.impact.toFixed(1)}</p>
                                <p className="text-xs text-muted-foreground">Impact</p>
                            </div>
                             <div className="space-y-1">
                                <Brain className="h-6 w-6 text-primary mx-auto"/>
                                <p className="text-xl font-bold text-primary">+{noroContribution.differentiation.toFixed(1)}</p>
                                <p className="text-xs text-muted-foreground">Differentiation</p>
                            </div>
                         </div>
                    </div>

                </div>
                <SheetFooter>
                    <SheetClose asChild><Button variant="ghost">Cancel</Button></SheetClose>
                    <Button onClick={handleSave}>Save Milestone</Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
};
