
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Student } from "@/lib/types";
import { ShieldAlert } from "lucide-react";

type RiskLevel = "Low" | "Medium" | "High";

const getBadgeVariant = (level: RiskLevel) => {
    if (level === 'Low') return 'default';
    if (level === 'Medium') return 'secondary';
    return 'destructive';
};

export function RiskExposureCard({ student }: { student: Student }) {
    if (!student.risk) {
        return null;
    }
    return (
        <Card>
            <CardHeader>
                 <div className="flex items-center gap-3">
                    <ShieldAlert className="h-6 w-6 text-primary" />
                    <CardTitle className="font-headline text-xl">
                        Risk Exposure Index
                    </CardTitle>
                </div>
                <CardDescription>
                    Identifies potential weak points in your overall application strategy.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                    <p className="font-medium">Application Risk</p>
                    <Badge variant={getBadgeVariant(student.risk.application)}>{student.risk.application}</Badge>
                </div>
                <div className="flex justify-between items-center">
                    <p className="font-medium">Financial Risk</p>
                    <Badge variant={getBadgeVariant(student.risk.financial)}>{student.risk.financial}</Badge>
                </div>
                <div className="flex justify-between items-center">
                    <p className="font-medium">Narrative Risk</p>
                    <Badge variant={getBadgeVariant(student.risk.narrative)}>{student.risk.narrative}</Badge>
                </div>
            </CardContent>
        </Card>
    );
}
