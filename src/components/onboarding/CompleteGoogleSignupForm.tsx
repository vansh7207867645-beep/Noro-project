"use client";

import React, { useState } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from 'lucide-react';
import { CURRICULUM_OPTIONS } from '@/lib/types';
import { COUNTRIES } from '@/lib/countries';

const formSchema = z.object({
  schoolName: z.string().min(3, "Please enter your school name."),
  gradeLevel: z.coerce.number(),
  curriculum: z.string().min(1, "Please select your curriculum."),
  otherCurriculum: z.string().optional(),
  country: z.string().min(1, "Please select your country."),
}).refine(data => {
    if (data.curriculum === 'Other') {
        return data.otherCurriculum && data.otherCurriculum.length > 2;
    }
    return true;
}, {
    message: "Please specify your curriculum",
    path: ["otherCurriculum"],
});

type CompleteSignupFormProps = {
    onSubmit: (values: Omit<z.infer<typeof formSchema>, 'otherCurriculum'>) => Promise<void>;
    isLoading: boolean;
};

export function CompleteGoogleSignupForm({ onSubmit, isLoading }: CompleteSignupFormProps) {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            schoolName: "",
            gradeLevel: 9,
            country: 'India',
        },
    });

    const curriculumValue = form.watch("curriculum");

    const handleFormSubmit = (values: z.infer<typeof formSchema>) => {
        const finalCurriculum = values.curriculum === 'Other' ? values.otherCurriculum! : values.curriculum;
        onSubmit({
            schoolName: values.schoolName,
            gradeLevel: values.gradeLevel,
            curriculum: finalCurriculum,
            country: values.country,
        });
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="schoolName"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>School Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Delhi Public School" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="gradeLevel"
                        render={({ field }) => (
                             <FormItem>
                                <FormLabel>Grade</FormLabel>
                                <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={String(field.value)}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {[8,9,10,11,12].map(g => <SelectItem key={g} value={String(g)}>{g}th Grade</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                             <FormItem>
                                <FormLabel>Country</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                 <FormField
                    control={form.control}
                    name="curriculum"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Curriculum</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger><SelectValue placeholder="Select your curriculum" /></SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {CURRICULUM_OPTIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {curriculumValue === 'Other' && (
                    <FormField
                        control={form.control}
                        name="otherCurriculum"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Please Specify Curriculum</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., State Board" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                     />
                )}
                <Button type="submit" className="w-full" disabled={isLoading}>
                     {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Complete Profile
                </Button>
            </form>
        </Form>
    );
}