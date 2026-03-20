
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Edit, X, Save } from "lucide-react";
import { useToast } from '@/hooks/use-toast';

const initialProfile = {
    name: 'Dr. Evelyn Reed',
    university: 'Stanford University',
    major: 'Computer Science',
    expertise: 'AI/ML, Essay Review, PhD Applications',
    bio: "Experienced AI researcher and PhD graduate from Stanford, passionate about helping students navigate the complexities of graduate school applications and crafting compelling narratives."
};

export default function MentorProfilePage() {
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState(initialProfile);
    const [draftProfile, setDraftProfile] = useState(initialProfile);
    const { toast } = useToast();

    const handleEdit = () => {
        setDraftProfile(profile);
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSave = () => {
        setProfile(draftProfile);
        setIsEditing(false);
        toast({
            title: "Profile Updated",
            description: "Your changes have been saved successfully.",
        });
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setDraftProfile(prev => ({ ...prev, [id]: value }));
    };

    const handleFeatureComingSoon = (feature: string) => {
        toast({
            title: "Coming Soon!",
            description: `The "${feature}" feature is currently under development.`,
        });
    };

    const currentData = isEditing ? draftProfile : profile;

    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">My Mentor Profile</h1>
                <div className="ml-auto flex items-center gap-2">
                    {isEditing ? (
                        <>
                            <Button size="sm" variant="ghost" onClick={handleCancel}><X className="h-4 w-4 mr-2" />Cancel</Button>
                            <Button size="sm" onClick={handleSave}><Save className="h-4 w-4 mr-2" />Save Changes</Button>
                        </>
                    ) : (
                        <Button size="sm" onClick={handleEdit}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Profile
                        </Button>
                    )}
                </div>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1">
                    <CardHeader className="items-center">
                        <div className="relative">
                            <Avatar className="w-32 h-32 text-4xl">
                                <AvatarImage src="https://placehold.co/128x128.png" alt="Mentor" data-ai-hint="mentor avatar" />
                                <AvatarFallback>M</AvatarFallback>
                            </Avatar>
                            {isEditing && (
                                <Button size="icon" variant="outline" className="absolute bottom-1 right-1 rounded-full" onClick={() => handleFeatureComingSoon('Change Photo')}>
                                    <Camera className="h-4 w-4"/>
                                    <span className="sr-only">Change photo</span>
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="text-center">
                        <CardTitle className="font-headline text-2xl">{profile.name}</CardTitle>
                        <p className="text-muted-foreground">Joined July 2024</p>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" className="w-full" onClick={() => handleFeatureComingSoon('Public Profile')}>View Public Profile</Button>
                    </CardFooter>
                </Card>
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Profile Details</CardTitle>
                        <CardDescription>This information will be displayed to students.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={currentData.name} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="university">University</Label>
                                <Input id="university" value={currentData.university} onChange={handleChange} disabled={!isEditing} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="major">Major</Label>
                                <Input id="major" value={currentData.major} onChange={handleChange} disabled={!isEditing} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="expertise">Areas of Expertise</Label>
                            <Input id="expertise" value={currentData.expertise} onChange={handleChange} disabled={!isEditing} />
                             <p className="text-xs text-muted-foreground">Separate areas with a comma.</p>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="bio">Short Bio</Label>
                            <Textarea id="bio" className="min-h-[100px]" value={currentData.bio} onChange={handleChange} disabled={!isEditing}/>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
