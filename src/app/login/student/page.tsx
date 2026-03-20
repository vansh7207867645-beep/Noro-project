import Link from 'next/link';
import { OnboardingFormStudent } from '@/components/onboarding/onboarding-form-student';
import { Compass } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoginForm } from '@/components/onboarding/login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudentLoginPage() {
    return (
        <div className="w-full min-h-screen flex items-center justify-center p-4">
            <Card className="mx-auto max-w-sm w-full">
                <CardHeader className="text-center">
                     <Link href="/" className="flex items-center justify-center gap-2 font-headline font-bold text-2xl text-primary mb-4">
                        <Compass className="h-8 w-8" />
                        <span>Noro</span>
                    </Link>
                    <CardTitle className="text-2xl font-headline">Welcome to NORO</CardTitle>
                    <CardDescription>
                        Your journey to college success starts here.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Tabs defaultValue="signup" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                             <TabsTrigger value="login">Log In</TabsTrigger>
                            <TabsTrigger value="signup">Sign Up</TabsTrigger>
                        </TabsList>
                        <TabsContent value="login">
                             <LoginForm userType="student" />
                        </TabsContent>
                         <TabsContent value="signup">
                            <OnboardingFormStudent />
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
