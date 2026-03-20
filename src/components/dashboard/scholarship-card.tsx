
"use client";

import React, { useState } from 'react';
import type { Scholarship, Student } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Sparkles, Calendar, Target, Loader2, ChevronDown, ChevronUp, BadgeIndianRupee } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { scholarshipWinProbability, ScholarshipWinProbabilityOutput } from '@/ai/flows/scholarship-matcher';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Separator } from '../ui/separator';

interface ScholarshipCardProps {
    scholarship: Scholarship;
    studentProfile: Student;
    onTrack: (scholarship: Scholarship) => void;
    isRecommended?: boolean;
}

export const ScholarshipCard = React.memo(function ScholarshipCard({ scholarship, studentProfile, onTrack, isRecommended }: ScholarshipCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [probabilityResult, setProbabilityResult] = useState<ScholarshipWinProbabilityOutput | null>(null);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const { toast } = useToast();

  const handleCalculateProbability = async () => {
    setIsLoading(true);
    setProbabilityResult(null);
    try {
        const ecString = studentProfile.extracurriculars ? Object.values(studentProfile.extracurriculars).flat().map(ec => ec.title).join(', ') : 'none';
        const studentProfileString = `Grade: ${studentProfile.grade}, GPA: ${studentProfile.gpa}, Interests: ${studentProfile.interests.join(', ')}, Activities: ${ecString}`;
        
        const result = await scholarshipWinProbability({
            studentProfile: studentProfileString,
            scholarshipTitle: scholarship.title,
            scholarshipDescription: scholarship.description,
            scholarshipEligibility: scholarship.eligibility.join(', '),
            scholarshipAmount: scholarship.amount,
        });

        setProbabilityResult(result);
        setIsInsightsOpen(true);
        toast({
            title: "Probability Calculated!",
            description: `AI analysis for "${scholarship.title}" is ready.`,
        });

    } catch (error) {
        console.error("AI Probability Error:", error);
        toast({
            variant: "destructive",
            title: "AI Analysis Failed",
            description: "Could not get analysis. Please try again later.",
        });
    } finally {
        setIsLoading(false);
    }
  };

  const getROIBadgeVariant = (roi: 'High ROI' | 'Medium ROI' | 'Low ROI') => {
      if (roi === 'High ROI') return 'default';
      if (roi === 'Medium ROI') return 'secondary';
      return 'destructive';
  }

  return (
    <Card className="flex flex-col hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-center">
            <CardTitle>{scholarship.title}</CardTitle>
            {isRecommended && <Badge variant="default">Recommended</Badge>}
        </div>
        <CardDescription>{scholarship.provider}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex justify-between items-center text-sm text-muted-foreground">
            <div className="flex items-center gap-2">Amount: <span className="font-semibold text-foreground">₹{scholarship.amount.toLocaleString('en-IN')}</span></div>
            <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Deadline: <span className="font-semibold text-foreground">{scholarship.deadline}</span></div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{scholarship.description}</p>
        <div className="flex flex-wrap gap-2">
            {scholarship.eligibility.map(e => <Badge key={e} variant="outline">{e}</Badge>)}
        </div>
        
        {scholarship.progress !== undefined && (
            <div>
                <div className="mb-1 flex justify-between">
                    <p className="text-sm font-medium">Progress</p>
                    <p className="text-sm text-muted-foreground">{scholarship.status}</p>
                </div>
                <Progress value={scholarship.progress} className="h-2" />
            </div>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2">
         <div className="flex w-full gap-2">
            <Button onClick={handleCalculateProbability} className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                {probabilityResult ? "Recalculate" : "Calc. Probability"}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => onTrack(scholarship)}>
                <Target className="h-4 w-4 mr-2" />
                Track
            </Button>
        </div>
        {probabilityResult && (
            <Collapsible open={isInsightsOpen} onOpenChange={setIsInsightsOpen} className="w-full pt-2">
                 <Separator className="my-2" />
                 <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between h-auto py-2">
                        <div className="text-left">
                            <p className="font-semibold text-primary">Win Probability: {probabilityResult.winProbability}%</p>
                            <p className="text-xs text-muted-foreground">({probabilityResult.confidenceBand} confidence)</p>
                        </div>
                         <span>
                             {isInsightsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                             <span className="sr-only">Toggle insights</span>
                        </span>
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                   <div className="p-4 bg-muted/50 rounded-md border text-sm mt-2 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">Expected Value (₹):</span>
                            <span className="font-bold text-primary">₹{Math.round(probabilityResult.expectedFinancialValue).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                             <span className="font-semibold">Strategic ROI:</span>
                            <Badge variant={getROIBadgeVariant(probabilityResult.effortToRewardRatio)}>{probabilityResult.effortToRewardRatio}</Badge>
                        </div>
                        <Separator />
                         <p className="font-semibold">Key Insights:</p>
                        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                            {probabilityResult.insights.split(/\s*-\s+/).filter(s => s.trim()).map((insight, i) => <li key={i}>{insight.trim()}</li>)}
                        </ul>
                   </div>
                </CollapsibleContent>
            </Collapsible>
        )}
      </CardFooter>
    </Card>
  );
});
