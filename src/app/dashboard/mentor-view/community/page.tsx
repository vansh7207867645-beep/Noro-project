
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MentorCommunityPage() {
    const { toast } = useToast();

    const handleNotify = () => {
        toast({
            title: "You're on the list!",
            description: "We'll notify you as soon as the Mentor Community Hub is live.",
        });
    };

    return (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm h-full">
          <div className="flex flex-col items-center gap-1 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-2xl font-bold tracking-tight">Mentor Community Hub</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              A dedicated space for mentors to share best practices, discuss challenges, and access exclusive resources. This feature is coming soon!
            </p>
            <Button className="mt-4" onClick={handleNotify}>Notify Me</Button>
          </div>
        </div>
    );
}
