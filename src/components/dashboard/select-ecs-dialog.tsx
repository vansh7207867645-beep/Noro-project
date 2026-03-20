'use client';

import { useState, useEffect } from 'react';
import { DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { EC } from '@/lib/types';

export const SelectECsDialog = ({ allEcs, selectedIds, onSave }: { allEcs: (EC & { grade: string })[], selectedIds: string[], onSave: (ids: string[]) => void }) => {
    const [draftIds, setDraftIds] = useState(selectedIds);

    useEffect(() => {
        setDraftIds(selectedIds);
    }, [selectedIds]);

    const handleToggle = (id: string) => {
        setDraftIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleSave = () => {
        onSave(draftIds);
    };

    return (
        <DialogContent className="max-w-2xl">
            <DialogHeader>
                <DialogTitle>Add Extracurriculars from Brag Sheet</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-96 pr-6">
                <div className="space-y-4">
                    {allEcs.map(ec => (
                        <div key={ec.id} className="flex items-center space-x-3 p-3 rounded-md border border-transparent hover:border-primary/20 has-[:checked]:border-primary/50 transition-colors">
                            <Checkbox
                                id={`ec-${ec.id}`}
                                checked={draftIds.includes(ec.id)}
                                onCheckedChange={() => handleToggle(ec.id)}
                            />
                            <Label htmlFor={`ec-${ec.id}`} className="w-full cursor-pointer">
                                <div className="flex justify-between">
                                    <div className="font-semibold">{ec.title}</div>
                                    <div className="text-xs text-muted-foreground">{ec.grade}th Grade</div>
                                </div>
                                <p className="text-sm text-muted-foreground font-normal">{ec.description}</p>
                            </Label>
                        </div>
                    ))}
                </div>
            </ScrollArea>
            <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                <DialogClose asChild><Button onClick={handleSave}>Save</Button></DialogClose>
            </DialogFooter>
        </DialogContent>
    );
};
