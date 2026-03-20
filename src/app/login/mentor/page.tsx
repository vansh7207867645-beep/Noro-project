import Link from 'next/link';
import { OnboardingFormMentor } from '@/components/onboarding/onboarding-form-mentor';
import { Compass } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoginForm } from '@/components/onboarding/login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function MentorLoginPage() {
    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4">
            <Card className="mx-auto max-w-sm w-full">
                <CardHeader className="text-center">
                     <Link href="/" className="flex items-center justify-center gap-2 font-headline font-bold text-2xl text-primary mb-4">
                        <Compass className="h-8 w-8" />
                        <span>Noro</span>
                    </Link>
                    <CardTitle className="text-2xl font-headline">Mentor Portal</CardTitle>
                    <CardDescription>
                        Join our community to guide the next generation of leaders.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="login">Log In</TabsTrigger>
                            <TabsTrigger value="signup">Sign Up</TabsTrigger>
                        </TabsList>
                         <TabsContent value="login">
                            <LoginForm userType="mentor" />
                        </TabsContent>
                        <TabsContent value="signup">
                            <OnboardingFormMentor />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
