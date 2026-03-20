
"use client";

import React, { useMemo } from 'react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { PieChart, Pie, Cell } from "recharts"
import type { CollegeApplication } from '@/lib/types';

// This component is now simplified as progress is no longer tracked per application in this way.
// It will now just show the total number of applications.

type ApplicationProgressChartProps = {
    applications: CollegeApplication[];
};

export function ApplicationProgressChart({ applications }: ApplicationProgressChartProps) {
    const totalApplications = applications.length;

    const chartData = useMemo(() => {
        if (totalApplications === 0) {
            return [{ name: "Not Started", value: 1, fill: "hsl(var(--muted))" }];
        }
        return [{ name: "Tracked", value: totalApplications, fill: "hsl(var(--primary))" }];
    }, [applications, totalApplications]);

    return (
        <ChartContainer
            config={{}}
            className="mx-auto aspect-square h-[250px] relative"
        >
            <PieChart>
            <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
            />
            <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} strokeWidth={5}>
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
            </Pie>
            </PieChart>
             <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
                <div className="text-center">
                    <p className="text-4xl font-bold text-primary font-headline">{totalApplications}</p>
                    <p className="text-sm text-muted-foreground mt-1">{totalApplications === 1 ? "Application" : "Applications"}</p>
                </div>
            </div>
        </ChartContainer>
    )
}
