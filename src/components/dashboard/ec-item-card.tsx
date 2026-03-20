
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, Sparkles, Loader2, Edit } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import type { EC } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';

interface ECItemCardProps {
    ec: EC;
    grade: string;
    loadingBoost: boolean;
    onGetBoost: (grade: string, ecId: string) => void;
    onRemove: (grade: string, ecId: string) => void;
    onEdit: (ec: EC, grade: string) => void;
    onUpgrade: (grade: string, ecId: string, boost: any) => void;
}

export const ECItemCard = React.memo(function ECItemCard({ ec, grade, loadingBoost, onGetBoost, onRemove, onEdit, onUpgrade }: ECItemCardProps) {
    const tierBadgeVariant = ec.tier === 'Tier 1' ? 'default'
        : ec.tier === 'Tier 2' ? 'secondary'
        : 'outline';
    
    return (
        <div className="p-4 rounded-lg border bg-card/50 space-y-3">
            <div className="flex justify-between items-start">
                <div>
                    <Badge variant={tierBadgeVariant} className="mb-2">{ec.tier}</Badge>
                    <h4 className="font-semibold">{ec.title}</h4>
                    <p className="text-sm text-muted-foreground">{ec.description}</p>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(ec, grade)}>
                        <Edit className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onGetBoost(grade, ec.id)} disabled={loadingBoost}>
                        {loadingBoost ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Sparkles className="h-4 w-4 text-primary" />}
                        <span className="sr-only">Get AI Boost</span>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onRemove(grade, ec.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                </div>
            </div>
             {ec.boost && (
                <Card className="mt-4 bg-primary/5 border-primary/20">
                    <CardHeader>
                        <CardTitle className="text-primary font-headline flex items-center gap-2">
                            <Sparkles className="h-5 w-5" />
                            EC Evolution Available
                        </CardTitle>
                        <CardDescription>
                            The AI has generated a more impactful version of this activity.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-xs text-muted-foreground font-semibold">EVOLVED TITLE</p>
                            <p className="font-bold">{ec.boost.evolvedTitle}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground font-semibold">EVOLVED DESCRIPTION</p>
                            <p className="text-sm">{ec.boost.evolvedDescription}</p>
                        </div>
                         <div>
                            <p className="text-xs text-muted-foreground font-semibold">UPGRADED TIER</p>
                            <Badge variant="default">{ec.boost.nextTier}</Badge>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground font-semibold">KEY ACTIONS TO COMPLETE</p>
                             <ul className="list-disc pl-5 mt-1 text-sm space-y-1">
                                {ec.boost.keyActions.map((action:string, i:number) => <li key={i}>{action}</li>)}
                            </ul>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={() => onUpgrade(grade, ec.id, ec.boost)}>
                            Accept & Upgrade Activity
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
});
