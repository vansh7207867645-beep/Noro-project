

"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bot, Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import type { Student } from '@/lib/types';
import { acceptanceProbabilitySimulator, type AcceptanceProbabilitySimulatorInput, type AcceptanceProbabilitySimulatorOutput } from '@/ai/flows/acceptance-probability-simulator';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { calculateOverallGpa } from '@/lib/academics';


const formSchema = z.object({
  gpa: z.coerce.number().min(0).max(4.0, "GPA must be between 0.0 and 4.0"),
  testScores: z.coerce.number().min(400).max(1600, "SAT score must be between 400 and 1600"),
  extracurriculars: z.string().min(20, "Please describe your extracurriculars in at least 20 characters."),
  essays: z.string().min(50, "Please provide your essay draft of at least 50 characters."),
});

// New Gauge Component
const ProbabilityGauge = ({ probability }: { probability: number }) => {
    const [displayProb, setDisplayProb] = useState(0);
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (displayProb / 100) * circumference;

    useEffect(() => {
        const finalProb = probability * 100;
        let start = 0;
        const duration = 1500; // Animation duration in ms
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            setDisplayProb(progress * finalProb);
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setDisplayProb(finalProb);
            }
        };

        requestAnimationFrame(animate);
    }, [probability]);

    return (
        <div className="relative flex items-center justify-center h-48 w-48">
            <svg className="transform -rotate-90" width="192" height="192" viewBox="0 0 140 140">
                <circle
                    stroke="hsl(var(--primary) / 0.1)"
                    fill="transparent"
                    strokeWidth="10"
                    r={radius}
                    cx="70"
                    cy="70"
                />
                <circle
                    className="transition-all duration-1000 ease-out"
                    stroke="hsl(var(--primary))"
                    fill="transparent"
                    strokeLinecap="round"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    r={radius}
                    cx="70"
                    cy="70"
                />
            </svg>
            <span className="absolute text-5xl font-headline text-primary">
                {displayProb.toFixed(1)}%
            </span>
        </div>
    );
};


export function AcceptanceSimulator() {
  const { toast } = useToast();
  const [result, setResult] = useState<AcceptanceProbabilitySimulatorOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { user } = useUser();
  const firestore = useFirestore();
  const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
  const { data: student } = useDoc<Student>(studentDocRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gpa: undefined,
      testScores: undefined,
      extracurriculars: "",
      essays: "",
    },
  });

   useEffect(() => {
    if (student) {
      const ecString = student.extracurriculars ? Object.values(student.extracurriculars).flat().map(ec => `${ec.title}: ${ec.description}`).join('; ') : "";
      const calculatedGpa = calculateOverallGpa(student.grades);
      
      form.reset({
        gpa: calculatedGpa || undefined,
        testScores: student.satScore,
        extracurriculars: ecString || "",
        essays: "",
      });
    }
  }, [student, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
        const simInput: AcceptanceProbabilitySimulatorInput = {
            ...values,
            careerAspirations: student?.careerAspirations ?? [],
        };
        const simResult = await acceptanceProbabilitySimulator(simInput);
        setResult(simResult);
    } catch (error) {
        console.error("AI Simulator Error:", error);
        toast({
            variant: "destructive",
            title: "Simulation Failed",
            description: "Could not run the simulation. Please try again later.",
        });
    } finally {
        setIsLoading(false);
    }
  }

  const renderInsights = (insights: string) => {
    const parts = insights.split(/(Reach:|Match:|Safety:)/);
    let currentCategory = '';
    const groupedInsights: { [key: string]: string[] } = { general: [], Reach: [], Match: [], Safety: [] };
    
    let generalInsights = parts[0].trim();
    if(generalInsights) {
        groupedInsights.general.push(generalInsights);
    }

    for (let i = 1; i < parts.length; i += 2) {
      const category = parts[i].replace(':', '');
      const content = parts[i+1].trim();
      if (category === 'Reach' || category === 'Match' || category === 'Safety') {
        const schools = content.split(/, | and /).map(s => s.trim()).filter(Boolean);
        groupedInsights[category] = schools;
      }
    }

    return (
        <div className="space-y-4 text-left">
            <div>
                <h4 className="font-semibold text-primary mb-2">Analysis</h4>
                <p className="text-sm text-muted-foreground">{groupedInsights.general[0]}</p>
            </div>
            <Separator />
            <div>
                <h4 className="font-semibold text-primary mb-2">University Recommendations</h4>
                 <div className="space-y-3">
                    {Object.keys(groupedInsights).filter(k => k !== 'general' && groupedInsights[k].length > 0).map(category => (
                        <div key={category}>
                             <h5 className="text-sm font-semibold">{category}</h5>
                             <div className="flex flex-wrap gap-2 mt-1">
                                {groupedInsights[category].map(school => <Badge key={school} variant="secondary">{school}</Badge>)}
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
    );
  };


  return (
     <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Input Your Profile</CardTitle>
          <CardDescription>Your details are pre-filled from your profile. You can adjust them for this simulation.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="gpa"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPA (4.0 scale)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" {...field} placeholder="e.g. 3.8" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="testScores"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Test Score (e.g., SAT)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} placeholder="e.g. 1450" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="extracurriculars"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Extracurricular Highlights</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., President of Robotics Club, 1st place at State Science Fair..." {...field} className="min-h-[100px]" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="essays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Essay Draft</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Paste your main essay draft here..." className="min-h-[150px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                Run Simulation
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">Simulation Result</CardTitle>
          <CardDescription>Your AI-generated acceptance probability and insights.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col flex-grow items-center justify-center p-6 space-y-4">
            {!result && !isLoading && (
                <div className="text-center text-muted-foreground">
                    <BarChart className="h-12 w-12 mx-auto mb-2"/>
                    <p>Your results will appear here.</p>
                </div>
            )}
            {isLoading && (
                 <div className="text-center text-muted-foreground">
                    <Loader2 className="h-12 w-12 mx-auto mb-2 animate-spin text-primary"/>
                    <p>Analyzing your profile...</p>
                </div>
            )}
            {result && (
                <div className="w-full text-center flex flex-col items-center space-y-6">
                    <ProbabilityGauge probability={result.probability} />
                    <Separator />
                    {renderInsights(result.insights)}
                </div>
            )}
        </CardContent>
      </Card>
     </div>
  );
}
