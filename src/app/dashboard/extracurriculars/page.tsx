

"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlusCircle, BrainCircuit, Paintbrush, Users, Lightbulb, Loader2, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { useToast } from "@/hooks/use-toast";
import type { EC, GradeECs, Student } from '@/lib/types';
import { ecBooster, EcBoosterOutput } from '@/ai/flows/ec-booster';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { ECItemCard } from '@/components/dashboard/ec-item-card';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AddECForm = dynamic(() => import('@/components/dashboard/add-ec-form').then(mod => mod.AddECForm), {
  loading: () => <Skeleton className="h-96 w-full" />,
  ssr: false,
});

const suggestedActivities = {
    "STEM & Research": [
        { title: "Publish a Research Paper", description: "Work with a mentor to conduct and publish original research in a journal." },
        { title: "Participate in a National Science Olympiad", description: "Compete against top students in subjects like Physics, Chemistry, or Biology." },
        { title: "Develop a Mobile App or Software", description: "Create a functional app that solves a real-world problem." }
    ],
    "Arts & Humanities": [
        { title: "Win a National Writing Competition", description: "Submit your poetry, short stories, or essays to prestigious contests." },
        { title: "Lead a Debate Club to a Championship", description: "Demonstrate public speaking and critical thinking skills." },
        { title: "Perform a Solo at a Major Music Recital", description: "Showcase your musical talent at a significant event." }
    ],
    "Leadership & Community": [
        { title: "Start a Non-Profit Organization", description: "Identify a community need and build an organization to address it." },
        { title: "Organize a Large-Scale Charity Event", description: "Manage a team to raise significant funds or awareness for a cause." },
        { title: "Intern at a Government Office", description: "Gain firsthand experience in public policy and civic engagement." }
    ]
};


export default function ExtracurricularsPage() {
  const [open, setOpen] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();
  const [loadingBoost, setLoadingBoost] = useState<{ [key: string]: boolean }>({});
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEcForEdit, setSelectedEcForEdit] = useState<{ ec: EC; grade: string } | null>(null);

  const { user } = useUser();
  const firestore = useFirestore();
  const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
  const { data: student, isLoading: isStudentLoading } = useDoc<Student>(studentDocRef);

  const ecs = useMemo(() => student?.extracurriculars || { "8": [], "9": [], "10": [], "11": [], "12": [] }, [student]);

  const updateStudentProfile = useCallback((newEcs: GradeECs) => {
    if (studentDocRef) {
      updateDocumentNonBlocking(studentDocRef, { extracurriculars: newEcs });
    }
  }, [studentDocRef]);

  const handleAddEC = useCallback((grade: string) => (ec: Omit<EC, 'id' | 'boost'>) => {
    const newEc: EC = { ...ec, id: `ec-${Date.now()}` };
    const newEcs = {
      ...ecs,
      [grade]: [...(ecs[grade] || []), newEc],
    };
    updateStudentProfile(newEcs);
  }, [ecs, updateStudentProfile]);

  const handleUpdateEC = useCallback((grade: string, ecId: string) => (updatedData: Omit<EC, 'id' | 'boost'>) => {
    if (!ecs[grade]) return;
    const newEcs = { ...ecs };
    const gradeActivities = [...newEcs[grade]];
    const ecIndex = gradeActivities.findIndex(e => e.id === ecId);

    if (ecIndex > -1) {
        const originalEc = gradeActivities[ecIndex];
        gradeActivities[ecIndex] = {
            ...originalEc,
            ...updatedData,
        };
        newEcs[grade] = gradeActivities;
        updateStudentProfile(newEcs);
        toast({
            title: "Activity Updated",
            description: `"${updatedData.title}" has been saved.`,
        });
        setIsEditDialogOpen(false);
    }
  }, [ecs, updateStudentProfile, toast]);

  const handleRemoveEC = useCallback((grade: string, id: string) => {
    const newEcs = {
      ...ecs,
      [grade]: ecs[grade].filter(ec => ec.id !== id),
    };
    updateStudentProfile(newEcs);
  }, [ecs, updateStudentProfile]);
  
  const setDialogStatus = (grade: string, isOpen: boolean) => {
      setOpen(prev => ({...prev, [grade]: isOpen}));
  }
  
  const handleAddToMyList = useCallback((activity: {title: string, description: string}) => {
      const currentGrade = String(student?.grade || "12");
      const newEc: EC = { 
          id: `ec-${Date.now()}`,
          title: activity.title,
          description: activity.description,
          tier: 'Tier 3'
      };
      
      const newEcs = {
        ...ecs,
        [currentGrade]: [...(ecs[currentGrade] || []), newEc],
      };
      updateStudentProfile(newEcs);

      toast({
          title: "Activity Added",
          description: `"${activity.title}" has been added to your ${currentGrade}th grade list.`,
      })
  }, [ecs, student?.grade, updateStudentProfile, toast]);

  const handleGetBoost = useCallback(async (grade: string, ecId: string) => {
    const ec = ecs[grade]?.find(e => e.id === ecId);
    if (!ec) return;

    setLoadingBoost(prev => ({ ...prev, [ecId]: true }));

    try {
        const result = await ecBooster({
            activity: ec.title,
            currentTier: ec.tier,
            currentDescription: ec.description,
        });

        const newEcs = { ...ecs };
        newEcs[grade] = ecs[grade].map(e =>
            e.id === ecId ? { ...e, boost: result } : e
        );
        updateStudentProfile(newEcs);
        toast({
            title: "AI Boost Complete!",
            description: "Suggestions have been added to your activity.",
        });

    } catch (error) {
        console.error("AI Boost Error:", error);
        toast({
            variant: "destructive",
            title: "AI Boost Failed",
            description: "Could not get suggestions. Please try again later.",
        });
    } finally {
        setLoadingBoost(prev => ({ ...prev, [ecId]: false }));
    }
  }, [ecs, updateStudentProfile, toast]);
  
  const handleEdit = useCallback((ec: EC, grade: string) => {
    setSelectedEcForEdit({ ec, grade });
    setIsEditDialogOpen(true);
  }, []);

    const handleUpgradeEC = useCallback((grade: string, ecId: string, boost: EcBoosterOutput) => {
        const newEcs = { ...ecs };
        const gradeActivities = [...newEcs[grade]];
        const ecIndex = gradeActivities.findIndex(e => e.id === ecId);

        if (ecIndex > -1) {
            gradeActivities[ecIndex] = {
                ...gradeActivities[ecIndex],
                title: boost.evolvedTitle,
                description: boost.evolvedDescription,
                tier: boost.nextTier === 'Already Top Tier' ? 'Tier 1' : boost.nextTier,
                boost: undefined, // Clear the boost data after upgrading
            };
            newEcs[grade] = gradeActivities;
            updateStudentProfile(newEcs);
            toast({
                title: "Activity Evolved! 🚀",
                description: `"${boost.evolvedTitle}" has replaced the previous version on your profile.`,
            });
        }
    }, [ecs, updateStudentProfile, toast]);


  const grades = ["8", "9", "10", "11", "12"];
  const suggestionIcons: { [key: string]: React.ReactElement } = {
        "STEM & Research": <BrainCircuit className="h-6 w-6 text-primary" />,
        "Arts & Humanities": <Paintbrush className="h-6 w-6 text-primary" />,
        "Leadership & Community": <Users className="h-6 w-6 text-primary" />,
    };
    
    const ecStrength = useMemo(() => {
        const total = Object.values(ecs).flat();
        if (total.length === 0) return 0;
        const tier1Count = total.filter(ec => ec.tier === 'Tier 1').length;
        const target = 4; // Example target for Tier 1 activities
        return Math.min((tier1Count / target) * 100, 100);
    }, [ecs]);

  if (isStudentLoading) {
      return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">My Extracurriculars</h1>
      </div>
      <Card>
        <CardHeader>
            <CardTitle className="section-title">EC Strength Meter</CardTitle>
            <CardDescription>Your portfolio strength based on high-impact (Tier 1) activities. Aim for at least 4 strong activities by 12th grade.</CardDescription>
        </CardHeader>
        <CardContent>
            <Progress value={ecStrength} />
            <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(ecStrength)}% of goal completed ({Object.values(ecs).flat().filter(ec => ec.tier === 'Tier 1').length} / 4 Tier 1 activities)</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="section-title">Activity Tracker</CardTitle>
          <CardDescription>
            Log your extracurricular activities by grade. Use the AI Booster to get ideas on how to improve them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="11" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              {grades.map(grade => (
                <TabsTrigger key={grade} value={grade}>{grade}th Grade</TabsTrigger>
              ))}
            </TabsList>
            {grades.map(grade => (
              <TabsContent key={grade} value={grade}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>Activities for {grade}th Grade</span>
                       <Dialog open={open[grade]} onOpenChange={(isOpen) => setDialogStatus(grade, isOpen)}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add New Activity for {grade}th Grade</DialogTitle>
                            </DialogHeader>
                            <AddECForm onAdd={handleAddEC(grade)} setOpen={(isOpen) => setDialogStatus(grade, isOpen)} initialData={undefined} />
                          </DialogContent>
                        </Dialog>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {ecs[grade] && ecs[grade].length > 0 ? (
                      ecs[grade].map(ec => (
                        <ECItemCard
                           key={ec.id}
                           ec={ec}
                           grade={grade}
                           loadingBoost={loadingBoost[ec.id]}
                           onGetBoost={handleGetBoost}
                           onRemove={handleRemoveEC}
                           onEdit={handleEdit}
                           onUpgrade={handleUpgradeEC}
                        />
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No activities logged for this grade.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <div className="flex items-center gap-3">
                 <Lightbulb className="h-8 w-8 text-primary" />
                <div>
                    <CardTitle className="section-title">Suggested Activities</CardTitle>
                    <CardDescription>Explore high-impact extracurriculars to strengthen your profile.</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="space-y-6">
            {Object.entries(suggestedActivities).map(([category, activities]) => (
                <div key={category}>
                    <div className="flex items-center gap-2 mb-4">
                        {suggestionIcons[category]}
                        <h3 className="text-lg font-semibold font-headline">{category}</h3>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {activities.map((activity) => (
                            <Card key={activity.title} className="bg-card/50">
                                <CardHeader>
                                    <CardTitle className="text-base">{activity.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="secondary" size="sm" className="w-full" onClick={() => handleAddToMyList(activity)}>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Add to My List
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </div>
            ))}
        </CardContent>
      </Card>
    </div>

    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Activity</DialogTitle>
            </DialogHeader>
            {selectedEcForEdit && (
                <AddECForm
                    onAdd={handleUpdateEC(selectedEcForEdit.grade, selectedEcForEdit.ec.id)}
                    setOpen={setIsEditDialogOpen}
                    initialData={selectedEcForEdit.ec}
                />
            )}
        </DialogContent>
    </Dialog>
    </>
  );
}
