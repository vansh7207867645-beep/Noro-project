
"use client";

import React from 'react';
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
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import type { Mentor } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  university: z.string().min(3, "Please enter your university name."),
  year: z.enum(["Freshman", "Sophomore", "Junior", "Senior", "Graduate"]),
  major: z.string().min(3, "Please enter your major."),
  expertise: z.string().min(5, "Please list at least one area of expertise."),
});

export function OnboardingFormMentor() {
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
            university: "",
            major: "",
            expertise: "",
        },
    });

    function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        createUserWithEmailAndPassword(auth, values.email, values.password)
            .then(userCredential => {
                const user = userCredential.user;

                const newMentor: Mentor = {
                    id: user.uid,
                    name: values.name,
                    university: values.university,
                    major: values.major,
                    expertise: values.expertise.split(',').map(s => s.trim()),
                    year: values.year,
                    status: 'Pending',
                    assignedStudents: [],
                };
                
                const mentorDocRef = doc(firestore, 'mentors', user.uid);
                
                setDocumentNonBlocking(mentorDocRef, newMentor, { merge: false });

                toast({
                    title: "Welcome Aboard!",
                    description: "Your mentor profile has been created.",
                });

                router.push('/dashboard/mentor-view');
            })
            .catch(error => {
                console.error("Mentor Signup Error:", error);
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
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Dr. Evelyn Reed" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="you@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <Input type="password" placeholder="********" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="university"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>University</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Stanford University" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="year"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Current Year</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select year" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="Freshman">Freshman</SelectItem>
                                        <SelectItem value="Sophomore">Sophomore</SelectItem>
                                        <SelectItem value="Junior">Junior</SelectItem>
                                        <SelectItem value="Senior">Senior</SelectItem>
                                        <SelectItem value="Graduate">Graduate Student</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="major"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Major</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Computer Science" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <FormField
                    control={form.control}
                    name="expertise"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Areas of Expertise</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Essay Review, AI/ML" {...field} />
                            </FormControl>
                             <FormDescription>
                                Separate areas with a comma.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Mentor Profile
                </Button>
            </form>
        </Form>
    );
}
