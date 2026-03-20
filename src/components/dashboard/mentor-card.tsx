
"use client";

import React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Mentor } from '@/lib/types';
import { Star, GraduationCap, BookOpen, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const MentorCard = React.memo(function MentorCard({ mentor }: { mentor: Mentor }) {
  const { toast } = useToast();

  const handleBookSession = () => {
    toast({
      title: "Booking Initiated",
      description: `Your request to book a session with ${mentor.name} is being processed.`,
    });
  }

  return (
    <Card className="relative flex flex-col text-center transition-all duration-300 group hover:-translate-y-1 hover:border-primary/30">
      <CardHeader className="items-center pt-8 pb-4">
        {mentor.synergyScore && mentor.synergyScore > 90 && (
            <Badge className="absolute top-4 right-4 z-10">Best Fit</Badge>
        )}
        <Image
          src={mentor.avatarUrl}
          alt={mentor.name}
          width={96}
          height={96}
          className="rounded-full border-2 border-primary/20 group-hover:border-primary/50 transition-colors"
          data-ai-hint="mentor avatar"
        />
      </CardHeader>
      <CardContent className="flex-grow">
        <CardTitle className="font-headline text-2xl tracking-tighter">{mentor.name}</CardTitle>
        <div className="text-sm text-muted-foreground flex items-center justify-center gap-2 mt-2">
            <GraduationCap className="h-4 w-4" />
            <span>{mentor.university} ({mentor.year})</span>
        </div>
         <div className="text-sm text-muted-foreground flex items-center justify-center gap-2 mt-1">
            <BookOpen className="h-4 w-4" />
            <span>{mentor.major}</span>
        </div>
         {mentor.synergyScore && (
            <div className="mt-3 text-center">
                <p className="text-xs font-bold text-primary/80 uppercase tracking-wider">Synergy Score</p>
                <p className="text-3xl font-headline text-primary">{mentor.synergyScore}</p>
            </div>
        )}
        <div className="flex justify-center items-center gap-1 mt-3 text-sm">
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="font-semibold text-foreground/90">{mentor.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({mentor.reviews} reviews)</span>
        </div>
        <div className="flex flex-wrap gap-2 justify-center mt-4">
          {mentor.expertise.map((skill) => (
            <Badge key={skill} variant="tertiary">{skill}</Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 p-6 pt-4">
        <p className="font-bold text-lg text-foreground/90">₹{mentor.price.toLocaleString('en-IN')} <span className="font-normal text-sm text-muted-foreground">/ session</span></p>
        <Button className="w-full" disabled={!mentor.isAvailable} onClick={handleBookSession}>
          {mentor.isAvailable ? 'BOOK SESSION' : 'UNAVAILABLE'}
        </Button>
      </CardFooter>
    </Card>
  );
});
