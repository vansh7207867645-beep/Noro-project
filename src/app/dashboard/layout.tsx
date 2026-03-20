
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, GraduationCap, LayoutDashboard, GanttChartSquare, Bot, User, Bell, Users, Landmark, Target, ClipboardList, Lightbulb, Briefcase, Trophy, FlaskConical, Compass, Rocket, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { NavItem } from '@/lib/types';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const studentNavItems: NavItem[] = [
  { href: '/dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/student-profile', title: 'My Profile', icon: User },
  { href: '/dashboard/my-grades', title: 'My Grades', icon: GraduationCap },
  { href: '/dashboard/roadmap', title: 'Roadmap', icon: GanttChartSquare },
  { href: '/dashboard/strategic-report', title: 'Strategic Report', icon: FileText },
  { href: '/dashboard/extracurriculars', title: 'Extracurriculars', icon: ClipboardList },
  { href: '/dashboard/brag-sheet', title: 'Brag Sheet', icon: Trophy },
  { href: '/dashboard/career-explorer', title: 'Career Explorer', icon: Briefcase },
  { href: '/dashboard/scholarships', title: 'Scholarships', icon: Target },
   { href: '/dashboard/financial-planner', title: 'Financial Planner', icon: Landmark },
  { href: '/dashboard/suggestions', title: 'Suggestions', icon: Lightbulb },
  { href: '/dashboard/mentors', title: 'Find Mentors', icon: Users },
  { href: '/dashboard/simulator', title: 'AI Simulator', icon: Bot },
];

const mentorNavItems: NavItem[] = [
  { href: '/dashboard/mentor-view', title: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/mentor-view/mentees', title: 'My Mentees', icon: Users },
  { href: '/dashboard/mentor-view/profile', title: 'My Profile', icon: User },
  { href: '/dashboard/mentor-view/community', title: 'Community', icon: BookOpen },
];


function SidebarNav({ isMentorMode }: { isMentorMode: boolean }) {
    const navItems = isMentorMode ? mentorNavItems : studentNavItems;
    const pathname = usePathname();
    
    return (
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "relative flex items-center gap-3 rounded-lg px-3 py-3 text-muted-foreground transition-all hover:text-primary/90",
                            isActive && "text-primary bg-primary/10"
                        )}
                    >
                        {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full"></div>}
                        <item.icon className="h-4 w-4" />
                        {item.title}
                    </Link>
                )
            })}
        </nav>
    );
}

// A temporary way to toggle between student and mentor view.
// In a real app, this would be based on the user's role.
function ViewSwitcher() {
    const [isMentor, setIsMentor] = React.useState(false);
    
    React.useEffect(() => {
        const currentPath = window.location.pathname;
         if (typeof window !== 'undefined') {
            setIsMentor(currentPath.startsWith('/dashboard/mentor-view'));
        }
    }, []);

    const handleSwitch = (checked: boolean) => {
        setIsMentor(checked);
        if (checked) {
            window.location.href = '/dashboard/mentor-view';
        } else {
             window.location.href = '/dashboard';
        }
    };


    return (
        <div className="flex items-center space-x-2 px-4 mt-auto mb-4">
            <Switch id="view-switcher" checked={isMentor} onCheckedChange={handleSwitch} />
            <Label htmlFor="view-switcher" className="text-sm">Mentor View</Label>
        </div>
    )
}


function Sidebar() {
    // This is a mock implementation. In a real app, you'd get this from user auth state.
    const [isMentorMode, setIsMentorMode] = React.useState(false);
    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            setIsMentorMode(window.location.pathname.startsWith('/dashboard/mentor-view'));
        }
    }, []);

    return (
        <div className="hidden border-r bg-card md:block no-print">
            <div className="flex h-full max-h-screen flex-col gap-2">
                <div className="flex h-16 items-center justify-center border-b px-4 lg:h-[68px] lg:px-6">
                    <Link href="/" className="flex items-center gap-2 font-headline font-bold text-2xl text-primary">
                        <Compass className="h-8 w-8" />
                        <span>Noro</span>
                    </Link>
                </div>
                <div className="flex-1 py-4">
                    <SidebarNav isMentorMode={isMentorMode} />
                </div>
                <ViewSwitcher />
            </div>
        </div>
    );
}


function Header() {
    // This is a mock implementation. In a real app, you'd get this from user auth state.
    const [isMentorMode, setIsMentorMode] = React.useState(false);
    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            setIsMentorMode(window.location.pathname.startsWith('/dashboard/mentor-view'));
        }
    }, []);

    return (
        <header className="flex h-16 items-center gap-4 border-b bg-card px-4 lg:h-[68px] lg:px-6 no-print">
            <Sheet>
                <SheetTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="shrink-0 md:hidden"
                    >
                        <GanttChartSquare className="h-5 w-5" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col p-0 bg-card">
                    <div className="flex h-16 items-center justify-center border-b px-4 lg:h-[68px] lg:px-6">
                        <Link href="/" className="flex items-center gap-2 font-headline font-bold text-2xl text-primary">
                            <Compass className="h-8 w-8" />
                            <span>Noro</span>
                        </Link>
                    </div>
                    <div className="py-4">
                        <SidebarNav isMentorMode={isMentorMode}/>
                    </div>
                     <div className="mt-auto p-4 border-t">
                        <ViewSwitcher />
                    </div>
                </SheetContent>
            </Sheet>
            <div className="w-full flex-1">
                {/* Maybe a search bar */}
            </div>
            <Button variant="ghost" size="icon" className="rounded-full">
                <Bell className="h-5 w-5" />
                <span className="sr-only">Toggle notifications</span>
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <Avatar className="h-9 w-9" data-ai-hint="user avatar">
                            <AvatarImage src="https://placehold.co/40x40.png" alt="@user" />
                            <AvatarFallback>{isMentorMode ? 'M' : 'S'}</AvatarFallback>
                        </Avatar>
                        <span className="sr-only">Toggle user menu</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href={isMentorMode ? "/dashboard/mentor-view/profile" : "/dashboard/student-profile"} passHref>
                        <DropdownMenuItem>Profile</DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Logout</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </header>
    );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Header />
        <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
