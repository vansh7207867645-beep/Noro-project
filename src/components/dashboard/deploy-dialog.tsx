"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Copy, Check, Rocket } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function DeployDialog() {
    const [isCopied, setIsCopied] = useState(false);
    const { toast } = useToast();
    const command = "firebase deploy --only hosting";

    const handleCopy = () => {
        navigator.clipboard.writeText(command).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
            toast({
                title: "Command Copied!",
                description: "Paste it into your terminal to deploy.",
            });
        });
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <Rocket className="mr-2 h-4 w-4" />
                    Deploy
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">Deploy Your Application</DialogTitle>
                    <DialogDescription>
                        Follow these steps to make your application live.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <h4 className="font-semibold">Step 1: Open the Terminal</h4>
                        <p className="text-sm text-muted-foreground">
                            In your code editor, open a new terminal panel. This is where you'll run the deployment command.
                        </p>
                    </div>
                     <div className="space-y-2">
                        <h4 className="font-semibold">Step 2: Copy the Command</h4>
                        <p className="text-sm text-muted-foreground">
                            Click the copy button below to copy the deployment command to your clipboard.
                        </p>
                         <div className="flex w-full items-center space-x-2">
                            <Input
                                value={command}
                                readOnly
                                className="bg-muted/50 font-mono text-sm"
                            />
                            <Button type="submit" size="icon" onClick={handleCopy}>
                                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>
                     <div className="space-y-2">
                        <h4 className="font-semibold">Step 3: Run the Command</h4>
                        <p className="text-sm text-muted-foreground">
                            Paste the command into your terminal and press Enter. After a few moments, the terminal will display your live website URL.
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
