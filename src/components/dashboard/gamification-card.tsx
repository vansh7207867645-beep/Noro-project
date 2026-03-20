
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/lib/types";
import { Trophy } from "lucide-react";

export function GamificationCard({ student }: { student: Student }) {
    if (!student.level || !student.xp) {
        return null;
    }

    const xpToNextLevel = student.level.number * 1000;
    const currentLevelXp = student.xp.academic; // using academic as the main xp for now
    const progress = (currentLevelXp / xpToNextLevel) * 100;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Trophy className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">
                        Level {student.level.number}: {student.level.title}
                    </CardTitle>
                </div>
                <CardDescription>
                    Complete tasks to earn XP and unlock deeper analytics.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="flex items-center gap-4">
                    <Progress value={progress} className="flex-grow"/>
                    <span className="font-bold text-primary text-sm">{currentLevelXp} / {xpToNextLevel} XP</span>
                </div>
            </CardContent>
        </Card>
    );
}
