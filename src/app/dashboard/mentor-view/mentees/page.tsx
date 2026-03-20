
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

const MOCK_MENTEES = [
  {
    name: 'Rohan Sharma',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'RS',
    email: 'rohan.s@example.com',
    progress: 75,
    lastActivity: 'Reviewed essay draft',
    status: 'On Track',
  },
  {
    name: 'Priya Patel',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'PP',
    email: 'priya.p@example.com',
    progress: 40,
    lastActivity: 'Finalized college list',
    status: 'Needs Attention',
  },
  {
    name: 'Amit Singh',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'AS',
    email: 'amit.s@example.com',
    progress: 90,
    lastActivity: 'Submitted 2 applications',
    status: 'On Track',
  },
  {
    name: 'Sneha Reddy',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'SR',
    email: 'sneha.r@example.com',
    progress: 20,
    lastActivity: 'Onboarding completed',
    status: 'At Risk',
  },
];

export default function MenteesPage() {
  const { toast } = useToast();

  const handleActionsMenu = (menteeName: string) => {
    toast({
      title: `Actions for ${menteeName}`,
      description: "This would open a menu to view the mentee's profile, send a message, etc.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">My Mentees</CardTitle>
        <CardDescription>
          Track and manage the progress of your assigned students.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">Avatar</span>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">
                Application Progress
              </TableHead>
              <TableHead className="hidden md:table-cell">
                Last Activity
              </TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_MENTEES.map((mentee) => (
              <TableRow key={mentee.email}>
                <TableCell className="hidden sm:table-cell">
                  <Avatar className="h-9 w-9" data-ai-hint="student avatar">
                    <AvatarImage src={mentee.avatar} alt="Avatar" />
                    <AvatarFallback>{mentee.fallback}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium">
                  <div className="font-medium">{mentee.name}</div>
                  <div className="text-sm text-muted-foreground md:hidden">
                    {mentee.email}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={mentee.status === 'On Track' ? 'default' : mentee.status === 'Needs Attention' ? 'secondary' : 'destructive'}>
                    {mentee.status}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                    <Progress value={mentee.progress} className="h-2" />
                    <span className="text-xs text-muted-foreground">{mentee.progress}% complete</span>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {mentee.lastActivity}
                </TableCell>
                <TableCell>
                   <Button aria-haspopup="true" size="icon" variant="ghost" onClick={() => handleActionsMenu(mentee.name)}>
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Toggle menu</span>
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
