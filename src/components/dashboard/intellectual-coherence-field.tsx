'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link as LinkIcon } from 'lucide-react';
import type { StrategicTwin } from '@/lib/types';

export const IntellectualCoherenceField = ({ data }: { data: StrategicTwin['coherenceField'] }) => {
    // This is a simplified SVG representation of a network graph for performance.
    const nodePositions = data.nodes.reduce((acc, node, i) => {
        const angle = (i / data.nodes.length) * 2 * Math.PI;
        acc[node.id] = {
            cx: 150 + 120 * Math.cos(angle),
            cy: 120 + 100 * Math.sin(angle),
            group: node.group,
        };
        return acc;
    }, {} as Record<string, { cx: number; cy: number; group: string }>);

    const groupColors: Record<string, string> = { "STEM": "#34d399", "Humanities": "#f97316", "Business": "#60a5fa", "Arts": "#ec4899", "Language": "#a78bfa", "Other": "#9ca3af" };

    return (
        <Card className="bg-card/50 md:col-span-3">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><LinkIcon className="h-5 w-5 text-primary"/>Intellectual Coherence Field</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
                 <svg width="300" height="240" viewBox="0 0 300 240">
                    <defs>
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>
                    {data.links.map((link, i) => {
                        const source = nodePositions[link.source];
                        const target = nodePositions[link.target];
                        if (!source || !target) return null;
                        return (
                            <line key={i} x1={source.cx} y1={source.cy} x2={target.cx} y2={target.cy} stroke="hsl(var(--primary))" strokeWidth="1" strokeOpacity={link.value * 0.8} />
                        )
                    })}
                    {Object.entries(nodePositions).map(([id, { cx, cy, group }]) => (
                         <g key={id} transform={`translate(${cx}, ${cy})`}>
                            <circle r="10" fill={groupColors[group] || '#9ca3af'} filter="url(#glow)" />
                            <text fill="white" fontSize="10" textAnchor="middle" dy="3">{id}</text>
                        </g>
                    ))}
                </svg>
            </CardContent>
        </Card>
    );
};
