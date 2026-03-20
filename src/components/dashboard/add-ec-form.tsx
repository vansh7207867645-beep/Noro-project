

"use client";

import React, { useState } from 'react';
import { format } from "date-fns";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { EC } from '@/lib/types';
import { Slider } from '../ui/slider';
import { EC_DOMAINS, type ECDomain } from '@/lib/ec-data';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '../ui/calendar';
import { cn } from '@/lib/utils';

export function AddECForm({ onAdd, setOpen, initialData }: { onAdd: (ec: Omit<EC, 'id' | 'boost'>) => void; setOpen: (open: boolean) => void; initialData?: Omit<EC, 'id' | 'boost' | 'grade'> }) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [tier, setTier] = useState<EC['tier']>(initialData?.tier || 'Tier 3');
    const [role, setRole] = useState(initialData?.role || '');
    const [progress, setProgress] = useState(initialData?.progress || 0);
    const [domain, setDomain] = useState<ECDomain | ''>(initialData?.domain || '');
    const [startDate, setStartDate] = useState<Date | undefined>(initialData?.startDate ? new Date(initialData.startDate) : undefined);
    const [dueDate, setDueDate] = useState<Date | undefined>(initialData?.dueDate ? new Date(initialData.dueDate) : undefined);
    

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!title || !description) return;

        // The grade is managed by the parent component, so we don't pass it here
        onAdd({ title, description, tier, domain: domain || 'Other', role, progress, startDate: startDate?.toISOString(), dueDate: dueDate?.toISOString() });
        setOpen(false);
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., President of Robotics Club"/>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Description & Achievements</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your responsibilities and impact." />
            </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="role">Your Role/Position</Label>
                    <Input id="role" value={role} onChange={e => setRole(e.target.value)} placeholder="e.g., Founder, Member, Intern" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="tier">Tier of Impact</Label>
                    <Select onValueChange={(value: EC['tier']) => setTier(value)} defaultValue={tier}>
                        <SelectTrigger id="tier">
                            <SelectValue placeholder="Select tier" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Tier 1">Tier 1 (National/International)</SelectItem>
                            <SelectItem value="Tier 2">Tier 2 (State/Regional)</SelectItem>
                            <SelectItem value="Tier 3">Tier 3 (School/Local)</SelectItem>
                            <SelectItem value="Tier 4">Tier 4 (Participation)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
             <div className="space-y-2">
                <Label htmlFor="domain">Activity Domain</Label>
                <Select onValueChange={(value: ECDomain) => setDomain(value)} defaultValue={domain}>
                    <SelectTrigger id="domain">
                        <SelectValue placeholder="Select a domain..." />
                    </SelectTrigger>
                    <SelectContent>
                        {EC_DOMAINS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                        </PopoverContent>
                    </Popover>
                </div>
                <div className="space-y-2">
                    <Label>End Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={dueDate} onSelect={setDueDate} />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

             <div className="space-y-2">
                <Label>Progress: {progress}%</Label>
                <Slider value={[progress]} onValueChange={(v) => setProgress(v[0])} max={100} step={10} />
            </div>

            <Button type="submit" className="w-full">{initialData ? 'Save Changes' : 'Add Activity'}</Button>
        </form>
    );
}
