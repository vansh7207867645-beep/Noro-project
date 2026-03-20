

"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';


const AcceptanceSimulator = dynamic(() => import('@/components/dashboard/acceptance-simulator').then(mod => mod.AcceptanceSimulator), {
    loading: () => <div className="grid gap-8 md:grid-cols-2 h-full"><Skeleton className="h-full"/><Skeleton className="h-full"/></div>,
    ssr: false,
});


export default function SimulatorPage() {
    return (
        <>
            <div className="flex items-center mb-4">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Acceptance Probability Simulator</h1>
            </div>
            <AcceptanceSimulator />
        </>
    );
}
