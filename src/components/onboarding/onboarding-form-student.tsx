

"use client";

import React, { useState } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Student, GradeHistory } from '@/lib/types';
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { generateBaselineMatrix } from '@/lib/noro-engine';
import { CURRICULUM_OPTIONS } from '@/lib/types';
import { COUNTRIES } from '@/lib/countries';
import { ScrollArea } from '@/components/ui/scroll-area';

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string().min(8, "Password must be at least 8 characters."),
  schoolName: z.string().min(3, "Please enter your school name."),
  gradeLevel: z.coerce.number(),
  curriculum: z.string().min(1, "Please select a curriculum."),
  otherCurriculum: z.string().optional(),
  country: z.string().min(1, "Please select your country."),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}).refine(data => {
    if (data.curriculum === 'Other') {
        return data.otherCurriculum && data.otherCurriculum.length > 2;
    }
    return true;
}, {
    message: "Please specify your curriculum",
    path: ["otherCurriculum"],
});


export function OnboardingFormStudent() {
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = React.useState(false);
    const auth = useAuth();
    const firestore = useFirestore();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            schoolName: "",
            gradeLevel: 9,
            country: "India",
        },
    });

    const curriculumValue = form.watch("curriculum");

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        
        createUserWithEmailAndPassword(auth, values.email, values.password)
            .then(userCredential => {
                const user = userCredential.user;
                const finalCurriculum = values.curriculum === 'Other' ? values.otherCurriculum! : values.curriculum;
                
                const { matrix: baselineMatrix, pillars: baselinePillars } = generateBaselineMatrix();
                const baselineScore = 0; // New users start at 0
                
                const initialCompletion = 44; // Base completion for email signup with core details

                const newProfile: Student = {
                    id: user.uid,
                    name: values.name,
                    email: values.email,
                    grade: values.gradeLevel,
                    school: values.schoolName,
                    academicSystem: finalCurriculum,
                    country: values.country,
                    engineVersion: 4.0,
                    profileCompletion: initialCompletion, 
                    genomeHealthScore: baselineScore,
                    preferredName: values.name.split(' ')[0],
                    interests: [],
                    careerAspirations: [],
                    extracurriculars: { "8": [], "9": [], "10": [], "11": [], "12": [] },
                    grades: {},
                    awards: [],
                    skills: [],
                    insights: [],
                    academicInterests: "",
                    strategicMatrix: baselineMatrix,
                    noroPillars: baselinePillars,
                };
                
                const studentDocRef = doc(firestore, 'students', user.uid);
                setDocumentNonBlocking(studentDocRef, newProfile, {});

                toast({
                    title: "Profile Created!",
                    description: "Your personalized dashboard is ready.",
                });
                
                router.push('/dashboard');
            })
            .catch(error => {
                console.error("Signup Error:", error);
                toast({
                    variant: "destructive",
                    title: "Signup Failed",
                    description: error.message.includes('email-already-in-use') 
                        ? "This email is already in use. Please log in."
                        : "Could not create your profile. Please try again.",
                });
                setIsLoading(false);
            });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                 <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Alex Doe" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="********" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                    <FormItem><FormLabel>Confirm Password</FormLabel><FormControl><Input type="password" placeholder="********" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                 <FormField control={form.control} name="schoolName" render={({ field }) => (
                    <FormItem><FormLabel>School Name</FormLabel><FormControl><Input placeholder="e.g., Delhi Public School" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="gradeLevel" render={({ field }) => (
                         <FormItem>
                            <FormLabel>Grade</FormLabel>
                            <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={String(field.value)}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {[8,9,10,11,12].map(g => <SelectItem key={g} value={String(g)}>{g}th Grade</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={form.control} name="country" render={({ field }) => (
                         <FormItem>
                            <FormLabel>Country</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent><ScrollArea className="h-72">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</ScrollArea></SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                 <FormField control={form.control} name="curriculum" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Curriculum</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select your curriculum" /></SelectTrigger></FormControl>
                            <SelectContent>{CURRICULUM_OPTIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
                 {curriculumValue === 'Other' && (
                    <FormField control={form.control} name="otherCurriculum" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Please Specify Curriculum</FormLabel>
                            <FormControl><Input placeholder="e.g., State Board" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                     )} />
                )}
                <Button type="submit" className="w-full" disabled={isLoading}>
                     {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create My Account
                </Button>
            </form>
        </Form>
    );
}
