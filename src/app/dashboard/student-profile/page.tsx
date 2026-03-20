

"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Edit, X, Save, Loader2, GraduationCap, Check } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ProfileCompletionCard } from '@/components/dashboard/profile-completion-card';
import { CAREER_OPTIONS, Student, AcademicSystem } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { doc } from 'firebase/firestore';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { cn } from '@/lib/utils';


export default function StudentProfilePage() {
    const [isEditing, setIsEditing] = useState(false);
    const [draftProfile, setDraftProfile] = useState<Student | null>(null);
    const { toast } = useToast();
    const [openCareers, setOpenCareers] = useState(false);
    
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const studentDocRef = useMemoFirebase(
        () => (user ? doc(firestore, 'students', user.uid) : null),
        [user, firestore]
    );

    const { data: profile, isLoading: isProfileLoading } = useDoc<Student>(studentDocRef);

    useEffect(() => {
        if (profile) {
            setDraftProfile(profile);
        }
    }, [profile]);

    const handleEdit = () => {
        if (profile) {
            setDraftProfile(profile);
            setIsEditing(true);
        }
    };

    const handleCancel = () => {
        if(profile) {
            setDraftProfile(profile);
        }
        setIsEditing(false);
    };

    const handleSave = () => {
        if (!draftProfile || !studentDocRef) return;

        const totalFields = 9; // Removed academic fields from direct calculation, added school
        const ecString = draftProfile.extracurriculars ? Object.values(draftProfile.extracurriculars).flat().map(ec => ec.title).join(', ') : "";
        const filledFields = [
            !!draftProfile.name,
            !!draftProfile.preferredName,
            !!draftProfile.grade,
            !!draftProfile.school,
            !!draftProfile.academicSystem,
            (draftProfile.careerAspirations?.length ?? 0) > 0,
            !!draftProfile.academicInterests,
            !!draftProfile.satScore || !!draftProfile.actScore,
            ecString.length > 0
        ].filter(Boolean).length;
        
        const newCompletion = Math.round((filledFields / totalFields) * 100);
        const updatedProfileData = {...draftProfile, profileCompletion: newCompletion };

        updateDocumentNonBlocking(studentDocRef, updatedProfileData);
      
        setIsEditing(false);
        toast({
            title: "Profile Updated",
            description: "Your changes have been saved successfully.",
        });
    };
    
    const handleDraftChange = (field: keyof Student, value: any) => {
        setDraftProfile(prev => (prev ? { ...prev, [field]: value } : null));
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value, type } = e.target;
        const parsedValue = type === 'number' ? (value === '' ? undefined : Number(value)) : value;
        handleDraftChange(id as keyof Student, parsedValue);
    };

    const handleSelectChange = (field: 'grade' | 'academicSystem') => (value: string) => {
         const parsedValue = field === 'grade' ? Number(value) : value;
         handleDraftChange(field, parsedValue);
    };

    const handleCareerSelect = (career: string, checked: boolean) => {
        if (!draftProfile) return;
        const currentAspirations = draftProfile.careerAspirations || [];
        let newAspirations;
        if (checked) {
            if (currentAspirations.length < 3) {
                newAspirations = [...currentAspirations, career];
            } else {
                 toast({
                    variant: "destructive",
                    title: "Maximum Selections Reached",
                    description: "You can only select up to 3 career aspirations."
                });
                return;
            }
        } else {
            newAspirations = currentAspirations.filter(c => c !== career);
        }
        handleDraftChange('careerAspirations', newAspirations);
    };
    
    const currentData = isEditing ? draftProfile : profile;

    if (isUserLoading || isProfileLoading) {
        return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <p className="ml-4">Loading Profile...</p></div>;
    }

    if (!user) {
        return <div className="text-center">Please log in to view your profile.</div>;
    }
    
    if (!currentData) {
        return <div className="text-center">No profile data found. This might be a new account.</div>;
    }

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-3xl font-headline tracking-tight">My Profile</h1>
                <div className="ml-auto flex items-center gap-2">
                    {isEditing ? (
                        <>
                            <Button size="sm" variant="ghost" onClick={handleCancel}><X className="h-4 w-4 mr-2" />CANCEL</Button>
                            <Button size="sm" onClick={handleSave}><Save className="h-4 w-4 mr-2" />SAVE</Button>
                        </>
                    ) : (
                        <Button size="sm" onClick={handleEdit}>
                            <Edit className="h-4 w-4 mr-2" />
                            EDIT PROFILE
                        </Button>
                    )}
                </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-1 space-y-6">
                    <Card>
                        <CardHeader className="items-center">
                            <div className="relative">
                                <Avatar className="w-32 h-32 text-4xl border-2 border-primary/30">
                                    <AvatarImage src="https://placehold.co/128x128.png" alt="Student" data-ai-hint="student avatar" />
                                    <AvatarFallback>{currentData.name ? currentData.name.substring(0, 2).toUpperCase() : 'S'}</AvatarFallback>
                                </Avatar>
                                {isEditing && (
                                    <Button size="icon" variant="outline" className="absolute bottom-1 right-1 rounded-full h-9 w-9">
                                        <Camera className="h-4 w-4"/>
                                        <span className="sr-only">Change photo</span>
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="text-center">
                            <CardTitle className="font-headline text-2xl tracking-tighter">{currentData.name}</CardTitle>
                            <p className="text-muted-foreground">{currentData.email}</p>
                        </CardContent>
                    </Card>
                    <ProfileCompletionCard completion={currentData.profileCompletion} />
                </div>
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl">Profile Details</CardTitle>
                        <CardDescription>This information helps us personalize your roadmap and suggestions.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" value={currentData.name ?? ''} onChange={handleChange} disabled={!isEditing} />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="preferredName">Preferred Name</Label>
                                <Input id="preferredName" value={currentData.preferredName ?? ''} onChange={handleChange} disabled={!isEditing} placeholder="How you want to be called"/>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="school">School Name</Label>
                            <Input id="school" value={currentData.school ?? ''} onChange={handleChange} disabled={!isEditing} placeholder="e.g., Delhi Public School" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={currentData.email ?? ''} onChange={handleChange} disabled={!isEditing} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="grade">Grade Level</Label>
                             <Select 
                                value={String(currentData.grade)} 
                                onValueChange={handleSelectChange('grade')}
                                disabled={!isEditing}
                            >
                                <SelectTrigger id="grade">
                                    <SelectValue placeholder="Select grade" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="9">9th Grade</SelectItem>
                                    <SelectItem value="10">10th Grade</SelectItem>
                                    <SelectItem value="11">11th Grade</SelectItem>
                                    <SelectItem value="12">12th Grade</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        {/* New Academic Section */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <GraduationCap className="h-6 w-6 text-primary" />
                                        <div>
                                            <CardTitle className="font-headline">Academic Profile</CardTitle>
                                            <CardDescription>
                                                Your detailed grades power the NORO Score™.
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <Button asChild variant="secondary" size="sm">
                                        <Link href="/dashboard/my-grades">
                                            <Edit className="h-3 w-3 mr-2" />
                                            Manage Grades
                                        </Link>
                                    </Button>
                                </div>
                            </CardHeader>
                             <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Academic System</Label>
                                    <Select onValueChange={handleSelectChange('academicSystem')} value={currentData.academicSystem} disabled={!isEditing}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select your academic system" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="US">US System (GPA)</SelectItem>
                                            <SelectItem value="IB">International Baccalaureate (IB)</SelectItem>
                                            <SelectItem value="CBSE/ICSE">Indian Boards (CBSE/ICSE)</SelectItem>
                                            <SelectItem value="Cambridge">Cambridge International (A-Levels)</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <p className="text-xs text-muted-foreground pt-2">All subject-specific grades and scores should be entered on the dedicated "My Grades" page for detailed analysis.</p>
                            </CardContent>
                        </Card>


                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="satScore">SAT Score</Label>
                                <Input id="satScore" type="number" value={currentData.satScore ?? ''} onChange={handleChange} disabled={!isEditing} placeholder="e.g., 1450" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="actScore">ACT Score</Label>
                                <Input id="actScore" type="number" value={currentData.actScore ?? ''} onChange={handleChange} disabled={!isEditing} placeholder="e.g., 32" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Career Aspirations (select up to 3)</Label>
                            <Popover open={openCareers} onOpenChange={setOpenCareers}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start font-normal h-auto min-h-10 text-left border-input"
                                        disabled={!isEditing}
                                        >
                                        <div className="flex flex-wrap gap-1">
                                            {currentData.careerAspirations?.length > 0 ? 
                                                currentData.careerAspirations.map(item => <Badge key={item} variant="tertiary">{item}</Badge>) 
                                                : <span className="text-muted-foreground">Select aspirations...</span>
                                            }
                                        </div>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search careers..." />
                                        <CommandList>
                                            <CommandEmpty>No results found.</CommandEmpty>
                                            <CommandGroup>
                                                <ScrollArea className="h-72">
                                                    {CAREER_OPTIONS.map((option) => {
                                                        const isSelected = currentData.careerAspirations?.includes(option);
                                                        return (
                                                            <CommandItem
                                                                key={option}
                                                                onSelect={() => {
                                                                    handleCareerSelect(option, !isSelected);
                                                                }}
                                                            >
                                                                <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                                                                {option}
                                                            </CommandItem>
                                                        );
                                                    })}
                                                </ScrollArea>
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="academicInterests">Academic Interests</Label>
                            <Input id="academicInterests" value={currentData.academicInterests ?? ''} onChange={handleChange} disabled={!isEditing} placeholder="e.g., AI, Economics, History" />
                             <p className="text-xs text-muted-foreground">Separate areas with a comma.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
