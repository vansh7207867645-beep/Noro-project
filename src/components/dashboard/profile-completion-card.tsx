
"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";

interface ProfileCompletionCardProps {
    completion: number;
}

export function ProfileCompletionCard({ completion }: ProfileCompletionCardProps) {

    const getMessage = () => {
        if (completion < 50) return "Let's get your profile set up!";
        if (completion < 100) return "You're almost there! Keep going.";
        return "Your profile is complete! Great job.";
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <User className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">Profile Completion</CardTitle>
                </div>
                <CardDescription>{getMessage()}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <Progress value={completion} className="flex-grow"/>
                    <span className="font-bold text-primary text-lg">{completion}%</span>
                </div>
            </CardContent>
            {completion < 100 && (
                 <CardFooter>
                    <Button asChild className="w-full" variant="secondary">
                        <Link href="/dashboard/student-profile">COMPLETE YOUR PROFILE</Link>
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
}
