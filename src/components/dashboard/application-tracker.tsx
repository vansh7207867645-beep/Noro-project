

"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, University } from 'lucide-react';
import type { CollegeApplication } from '@/lib/types';
import { AddApplicationDialog } from './add-application-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { universities } from '@/lib/university-data';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface ApplicationTrackerProps {
    applications: CollegeApplication[];
    setApplications: (applications: CollegeApplication[]) => void;
    onUpdateApplication: (appId: string, updateData: Partial<CollegeApplication>) => void;
    onDeleteApplication: (appId: string) => void;
    focusedUniversityId: string | null;
    onSetFocusedUniversity: (id: string) => void;
}

export const ApplicationTracker = React.memo(function ApplicationTracker({ applications, setApplications, onUpdateApplication, onDeleteApplication, focusedUniversityId, onSetFocusedUniversity }: ApplicationTrackerProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleUniversityClick = (appId: string) => {
        onSetFocusedUniversity(appId);
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <University className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline">My Universities</CardTitle>
                </div>
                <CardDescription>Select a university to make it the focus of your dashboard analysis. Your NORO Score™ will update based on its specific admission model.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                 <RadioGroup value={focusedUniversityId ?? ""} onValueChange={onSetFocusedUniversity} className="space-y-3">
                    {applications.length > 0 ? applications.map(app => {
                        const university = universities.find(u => u.id === app.id);
                        return (
                            <div key={app.id} className={cn("flex items-center p-3 rounded-lg border bg-card/50 gap-4 transition-colors", focusedUniversityId === app.id && "border-primary/70 ring-1 ring-primary/70")}>
                                <RadioGroupItem value={app.id} id={app.id} />
                                <Label htmlFor={app.id} className="font-semibold flex-grow cursor-pointer">{app.name}</Label>
                                <Button asChild variant="link" size="sm" className="text-muted-foreground"><Link href={`/dashboard/application/${app.id}`}>Details</Link></Button>
                                <Select
                                    value={app.major}
                                    onValueChange={(newMajor) => onUpdateApplication(app.id, { major: newMajor })}
                                >
                                    <SelectTrigger className="w-[250px]">
                                        <SelectValue placeholder="Select Program..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {university?.programs.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); onDeleteApplication(app.id); }}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        )
                    }) : (
                        <p className="text-sm text-center text-muted-foreground py-8">No colleges added yet. Click below to build your list.</p>
                    )}
                 </RadioGroup>
            </CardContent>
            <CardFooter>
                 <AddApplicationDialog
                    open={isDialogOpen}
                    setOpen={setIsDialogOpen}
                    currentApplications={applications}
                    onAddApplications={setApplications}
                >
                    <Button variant="outline" className="w-full" onClick={() => setIsDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add/Remove Colleges
                    </Button>
                </AddApplicationDialog>
            </CardFooter>
        </Card>
    );
});
