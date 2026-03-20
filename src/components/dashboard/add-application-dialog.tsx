
"use client";

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { PlusCircle, CheckCircle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { universities } from '@/lib/university-data';
import type { University, CollegeApplication } from '@/lib/types';
import { Label } from '../ui/label';

interface AddApplicationDialogProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    currentApplications: CollegeApplication[];
    onAddApplications: (newApplications: CollegeApplication[]) => void;
    children: React.ReactNode;
}

export function AddApplicationDialog({
    open,
    setOpen,
    currentApplications,
    onAddApplications,
    children
}: AddApplicationDialogProps) {
    const [selectedUniversities, setSelectedUniversities] = useState<University[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const availableUniversities = useMemo(() => {
        const currentAppIds = new Set(currentApplications.map(app => app.id));
        return universities.filter(uni => !currentAppIds.has(uni.id));
    }, [currentApplications]);

    const filteredUniversities = useMemo(() => {
        if (!searchTerm) return availableUniversities;
        return availableUniversities.filter(uni => uni.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [searchTerm, availableUniversities]);

    const handleSelectUniversity = (university: University) => {
        setSelectedUniversities(prev => {
            const isSelected = prev.some(u => u.id === university.id);
            if (isSelected) {
                return prev.filter(u => u.id !== university.id);
            }
            return [...prev, university];
        });
    };
    
    const handleSave = () => {
        const newApplications: CollegeApplication[] = selectedUniversities.map(uni => ({
            id: uni.id,
            name: uni.name,
            progress: 0,
            status: 'Not Started',
            selectedECIds: [],
            essay: ''
        }));
        onAddApplications(newApplications);
        setSelectedUniversities([]);
        setSearchTerm('');
        setOpen(false);
    };
    
    // Reset state when dialog is closed
    const handleOpenChange = (isOpen: boolean) => {
        if (!isOpen) {
            setSelectedUniversities([]);
            setSearchTerm('');
        }
        setOpen(isOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            {children}
            <DialogContent className="p-0 max-w-2xl">
                <DialogHeader className="p-4 border-b">
                    <DialogTitle>Add New College Applications</DialogTitle>
                </DialogHeader>
                <div className="p-4">
                    <Input 
                        placeholder="Search for a university..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <ScrollArea className="h-[400px]">
                    <div className="space-y-1 p-4 pt-0">
                        {filteredUniversities.length > 0 ? filteredUniversities.map((university) => {
                            const isSelected = selectedUniversities.some(u => u.id === university.id);
                            return (
                                <div
                                    key={university.id}
                                    onClick={() => handleSelectUniversity(university)}
                                    className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-accent"
                                >
                                    {isSelected ? (
                                        <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                                    ) : (
                                        <PlusCircle className="h-5 w-5 text-muted-foreground shrink-0" />
                                    )}
                                    <Label className="cursor-pointer flex-grow">{university.name}</Label>
                                    <span className="text-xs text-muted-foreground">{university.country}</span>
                                </div>
                            );
                        }) : (
                            <p className="text-center text-sm text-muted-foreground py-4">No results found.</p>
                        )}
                    </div>
                </ScrollArea>
                <DialogFooter className="p-4 border-t">
                    <DialogClose asChild>
                        <Button variant="ghost">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSave} disabled={selectedUniversities.length === 0}>
                        Add {selectedUniversities.length > 0 ? selectedUniversities.length : ''} Application{selectedUniversities.length === 1 ? '' : 's'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
