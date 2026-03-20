
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CheckCircle, Clock, Users, MessageSquare, ArrowUpRight, BadgeIndianRupee } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

const MOCK_MENTEES_SUMMARY = [
  {
    name: 'Rohan Sharma',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'RS',
    progress: 75,
    status: 'On Track',
    alert: 'Reviewed essay draft yesterday.'
  },
  {
    name: 'Priya Patel',
    avatar: 'https://placehold.co/40x40.png',
    fallback: 'PP',
    progress: 40,
    status: 'Needs Attention',
    alert: 'Awaiting college list finalization.'
  },
];

export default function MentorDashboardPage() {
    return (
        <>
            <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Welcome, Mentor!</h1>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="font-headline">Mentees at a Glance</CardTitle>
                        <CardDescription>A quick overview of your students' progress and recent activities.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                    {MOCK_MENTEES_SUMMARY.map(mentee => (
                        <div key={mentee.name} className="flex items-center gap-4">
                            <Avatar className="h-10 w-10" data-ai-hint="student avatar">
                                <AvatarImage src={mentee.avatar} />
                                <AvatarFallback>{mentee.fallback}</AvatarFallback>
                            </Avatar>
                            <div className="flex-grow">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">{mentee.name}</p>
                                    <p className="text-sm text-muted-foreground">{mentee.progress}%</p>
                                </div>
                                <Progress value={mentee.progress} className="h-2 mt-1" />
                            </div>
                            <Button variant="secondary" size="sm" asChild>
                                <Link href="/dashboard/mentor-view/mentees">View Profile</Link>
                            </Button>
                        </div>
                    ))}
                    </CardContent>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/dashboard/mentor-view/mentees">View All Mentees</Link>
                        </Button>
                    </CardFooter>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Mentees</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">4</div>
                            <p className="text-xs text-muted-foreground">2 need urgent attention</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                            <BadgeIndianRupee className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">₹12,500</div>
                            <p className="text-xs text-muted-foreground">+ ₹2,500 this month</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tasks To Review</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">8</div>
                            <p className="text-xs text-muted-foreground">3 essays, 5 activity lists</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
