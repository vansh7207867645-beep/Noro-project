
"use client";

import React, { useMemo, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doc, collection } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2, Sparkles, HelpCircle, University as UniversityIcon, FileText } from 'lucide-react';
import type { Student, CollegeApplication, Task, StrategicIntelligenceMatrix, NoroPillars } from '@/lib/types';
import { ApplicationTracker } from '@/components/dashboard/application-tracker';
import { StrategicLeverageEngine } from '@/components/dashboard/ai-insight-feed';
import { useUser, useFirestore, useDoc, useCollection, setDocumentNonBlocking, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { ImpactPropagationCard } from '@/components/dashboard/impact-propagation-card';
import { NarrativeCohesionCard } from '@/components/dashboard/narrative-cohesion-card';
import { CompetitiveLandscapeCard } from '@/components/dashboard/competitive-landscape-card';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { universities } from '@/lib/university-data';
import { calculateStrategicMatrix } from '@/lib/noro-engine';
import { StrategicIntelligenceMatrix } from '@/components/dashboard/strategic-genome-map';

const StrategicGapRadar = dynamic(() => import('@/components/dashboard/strategic-gap-radar').then(mod => mod.StrategicGapRadar), {
    loading: () => <Skeleton className="h-[400px] w-full" />,
    ssr: false,
});


export default function DashboardPage() {
  const [focusedUniversityId, setFocusedUniversityId] = useState<string | null>(null);

  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const studentDocRef = useMemoFirebase(() => (user ? doc(firestore, 'students', user.uid) : null), [user, firestore]);
  const { data: studentProfile, isLoading: isProfileLoading } = useDoc<Student>(studentDocRef);
  
  const applicationsCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'applicationPlans') : null), [user, firestore]);
  const { data: applications, isLoading: areAppsLoading } = useCollection<CollegeApplication>(applicationsCollectionRef);
  
  const tasksCollectionRef = useMemoFirebase(() => (user ? collection(firestore, 'students', user.uid, 'tasks') : null), [user, firestore]);
  const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollectionRef);
  
  const [strategicSnapshot, setStrategicSnapshot] = useState<Student | null>(null);
  const [isSnapshotLoading, setSnapshotLoading] = useState(true);

  const institutionalProfile = useMemo(() => {
    return universities.find(u => u.id === focusedUniversityId) || universities[0];
  }, [focusedUniversityId]);

  const focusedApplication = useMemo(() => {
      return applications?.find(a => a.id === focusedUniversityId);
  }, [applications, focusedUniversityId]);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
        router.push('/login/student');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    if (!focusedUniversityId && applications && applications.length > 0) {
        setFocusedUniversityId(applications[0].id);
    }
  }, [applications, focusedUniversityId]);

  useEffect(() => {
    const isDataLoading = isUserLoading || isProfileLoading || areAppsLoading || areTasksLoading;

    if (isDataLoading) {
        setSnapshotLoading(true);
        return;
    }
    
    // If studentProfile is available, trigger calculation
    if (studentProfile) {
        setSnapshotLoading(true); // Set loading true before calculation
        const snapshot = calculateStrategicMatrix(studentProfile, institutionalProfile, focusedApplication, tasks);
        setStrategicSnapshot(snapshot);
        setSnapshotLoading(false);
    } else {
        // Handle case where profile is loaded but null (e.g., new user, data deleted)
        setStrategicSnapshot(null);
        setSnapshotLoading(false);
    }
  }, [isUserLoading, isProfileLoading, areAppsLoading, areTasksLoading, studentProfile, institutionalProfile, focusedApplication, tasks]);


  const handleSetApplications = useCallback((newApplications: CollegeApplication[]) => {
      if (!user || !firestore) return;
      newApplications.forEach(app => {
          const appRef = doc(firestore, 'students', user.uid, 'applicationPlans', app.id);
          const appData: Partial<CollegeApplication> = {
              progress: 0,
              status: 'Not Started',
              selectedECIds: [],
              essay: '',
              studentId: user.uid, 
          };
          setDocumentNonBlocking(appRef, {...appData, id: app.id, name: app.name}, { merge: true });
      });
  }, [user, firestore]);

   const handleUpdateApplication = useCallback((appId: string, updateData: Partial<CollegeApplication>) => {
        if (!user) return;
        const appRef = doc(firestore, 'students', user.uid, 'applicationPlans', appId);
        updateDocumentNonBlocking(appRef, updateData);
    }, [user, firestore]);

    const handleDeleteApplication = useCallback((appId: string) => {
        if (!user || !applications) return;
        if (focusedUniversityId === appId) {
            const newFocusId = applications?.find(a => a.id !== appId)?.id || null;
            setFocusedUniversityId(newFocusId);
        }
        const appRef = doc(firestore, 'students', user.uid, 'applicationPlans', appId);
        deleteDocumentNonBlocking(appRef);
    }, [user, firestore, applications, focusedUniversityId]);


  const confidence = useMemo(() => {
      const completion = studentProfile?.profileCompletion || 0;
      if (completion > 80) return 'High';
      if (completion > 50) return 'Moderate';
      return 'Low';
  }, [studentProfile]);


  if (isUserLoading || isProfileLoading || areAppsLoading || areTasksLoading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <p className="ml-4">Loading User Data...</p></div>;
  }
  
  const currentProfile = strategicSnapshot || studentProfile;
  const displayName = currentProfile?.preferredName || currentProfile?.name?.split(' ')[0] || 'New Student';
  const defaultPillars: NoroPillars = {
    academicDepth: 0, academicConsistency: 0, intellectualArchitecture: 0, researchPenetration: 0,
    leadershipCentrality: 0, initiativeDensity: 0, competitiveAlignment: 0, strategicMomentum: 0, executionReliability: 0,
  };
  
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-3xl font-headline tracking-tight">Welcome, {displayName}!</h1>
        <Button asChild variant="outline" className="ml-auto">
            <Link href="/dashboard/strategic-report">
                <FileText className="mr-2 h-4 w-4"/>
                Generate Strategic Report
            </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
                 <StrategicGapRadar
                    pillars={currentProfile?.noroPillars || defaultPillars}
                    benchmark={institutionalProfile.admittedAxisAverages}
                    universityName={institutionalProfile.name}
                />
          </div>
          <div className="lg:col-span-1 space-y-6">
                <StrategicLeverageEngine matrix={currentProfile?.strategicMatrix} />
          </div>
      </div>
      
      <div className="grid gap-6 lg:grid-cols-1">
        <StrategicIntelligenceMatrix matrix={currentProfile?.strategicMatrix} isLoading={isSnapshotLoading} />
      </div>
        
      <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
                {applications ? (
                    <ApplicationTracker 
                        applications={applications} 
                        setApplications={handleSetApplications}
                        onUpdateApplication={handleUpdateApplication}
                        onDeleteApplication={handleDeleteApplication}
                        focusedUniversityId={focusedUniversityId}
                        onSetFocusedUniversity={setFocusedUniversityId}
                    />
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline flex items-center gap-2"><UniversityIcon/> My Universities</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-muted-foreground py-8">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                            <p>Loading application data...</p>
                        </CardContent>
                    </Card>
                )}
            </div>
            
            <div className="lg:col-span-1 space-y-6">
                <ImpactPropagationCard student={currentProfile} />
                <NarrativeCohesionCard student={currentProfile} />
                <CompetitiveLandscapeCard student={currentProfile} />
            </div>
        </div>
    </>
  );
}
