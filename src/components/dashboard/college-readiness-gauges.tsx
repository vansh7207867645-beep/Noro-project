
"use client";

import React, { useMemo } from 'react';
import type { CollegeApplication, Student } from '@/lib/types';

type GaugeProps = {
  value: number;
  label: string;
  color: string;
};

const Gauge = ({ value, label, color }: GaugeProps) => {
  const clampedValue = Math.min(100, Math.max(0, value));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="100" height="100" viewBox="0 0 100 100" className="transform -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="hsl(var(--primary) / 0.1)"
          strokeWidth="10"
          fill="transparent"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke={color}
          strokeWidth="10"
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
        />
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dy=".3em"
          className="text-xl font-bold fill-current text-foreground transform rotate-90"
          style={{ transformOrigin: 'center' }}
        >
          {`${Math.round(clampedValue)}%`}
        </text>
      </svg>
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
    </div>
  );
};

type CollegeReadinessGaugesProps = {
    student: Student;
    applications: CollegeApplication[];
}

export function CollegeReadinessGauges({ student, applications }: CollegeReadinessGaugesProps) {
    
    const readinessData = useMemo(() => {
        const gpaScore = (student?.gpa > 0 ? (student.gpa / 4.0) * 100 : 0);
        
        const testScore = student?.satScore ?? (student.actScore ? student.actScore * 44.4 : 0);
        const testScoreNormalized = testScore > 0 ? (Math.max(0, testScore - 1000) / 600) * 100 : 0;
        
        const academics = (gpaScore * 0.6) + (testScoreNormalized * 0.4);

        const ecString = student.extracurriculars ? Object.values(student.extracurriculars).flat().map(ec => ec.title).join(', ') : "";
        const ecCount = ecString.split(',').filter(s => s.trim()).length || 0;
        const extracurriculars = Math.min(100, (ecCount / 5) * 100);

        const appProgress = applications.length > 0 ? applications.reduce((acc, app) => acc + app.progress, 0) / applications.length : 0;
        
        return { academics, extracurriculars, appProgress };
    }, [student, applications]);

    return (
        <div className="flex justify-around items-center w-full h-[150px] py-4 px-2">
            <Gauge value={readinessData.academics} label="Academics" color="hsl(var(--primary))" />
            <Gauge value={readinessData.extracurriculars} label="Activities" color="hsl(var(--primary))" />
            <Gauge value={readinessData.appProgress} label="Apps" color="hsl(var(--primary))" />
        </div>
    )
}
