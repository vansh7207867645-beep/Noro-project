
"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { CollegeScholarship } from '@/lib/types';

interface ScholarshipDetailDialogProps {
    scholarship: CollegeScholarship | null;
    open: boolean;
    setOpen: (open: boolean) => void;
}

export function ScholarshipDetailDialog({ scholarship, open, setOpen }: ScholarshipDetailDialogProps) {
    if (!scholarship) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-semibold">{scholarship.name}</DialogTitle>
                    <DialogDescription className="text-base text-muted-foreground">
                        {scholarship.collegeName ? `Offered by ${scholarship.collegeName}` : 'General Scholarship'}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div>
                        <h4 className="font-semibold mb-2 text-primary">Key Information</h4>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                            <p><strong>Type:</strong> <Badge variant="secondary">{scholarship.type}</Badge></p>
                            <p><strong>Deadline:</strong> {scholarship.application_deadline || 'Rolling'}</p>
                             {scholarship.amount_min_usd && <p><strong>Min Amount:</strong> ${scholarship.amount_min_usd.toLocaleString()}</p>}
                            {scholarship.amount_max_usd && <p><strong>Max Amount:</strong> ${scholarship.amount_max_usd.toLocaleString()}</p>}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2 text-primary">Coverage</h4>
                         <div className="flex flex-wrap gap-2">
                           {scholarship.coverages.map(item => <Badge key={item}>{item}</Badge>)}
                        </div>
                    </div>

                     <div>
                        <h4 className="font-semibold mb-2 text-primary">Eligibility</h4>
                         <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            {scholarship.eligibility.map((req, i) => <li key={i}>{req}</li>)}
                         </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2 text-primary">Application Process</h4>
                        <p className="text-sm text-muted-foreground">{scholarship.application_process}</p>
                    </div>

                    {scholarship.notes && (
                         <div>
                            <h4 className="font-semibold mb-2 text-primary">Notes</h4>
                            <p className="text-sm text-muted-foreground">{scholarship.notes}</p>
                        </div>
                    )}
                     <a href={scholarship.apply_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                       Official Application Link &rarr;
                    </a>
                </div>
            </DialogContent>
        </Dialog>
    );
}
