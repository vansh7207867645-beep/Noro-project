
'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight, Compass, Users, GitBranch, BarChart3, ShieldAlert, TrendingUp, Lightbulb, FileText, CheckCircle, BarChart, Trophy, Briefcase, User, Layers, BrainCircuit, Activity, Check } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, useInView } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const SimulationWrapper = dynamic(() => import('@/components/landing/simulation-wrapper'), {
    loading: () => <Skeleton className="container mx-auto h-[700px]" />,
    ssr: false,
});

// --- Motion Variants ---
const sectionVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 1) => ({ 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.2, delay: i * 0.1 }
  })
};

const itemVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};


// =======================================================================
// PART 1: NEW VISUAL COMPONENTS AS PER PROMPT
// =======================================================================

const ComparisonVisual = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const StatBar = ({ label, value, isDynamic = false }: { label: string, value: number, isDynamic?: boolean }) => (
        <div className="w-full">
            <p className="text-xs text-left text-muted-foreground">{label}</p>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <motion.div
                    className={cn("h-full rounded-full", isDynamic ? "bg-primary" : "bg-muted-foreground/50")}
                    initial={{ width: 0 }}
                    animate={{ width: isInView ? `${value}%` : 0 }}
                    transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                />
            </div>
        </div>
    );

    return (
         <div ref={ref} className="grid grid-cols-2 gap-4 md:gap-8 h-full items-center">
            {/* LEFT: Static Profile */}
            <Card className="bg-card/30 border-border/50 h-fit">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base text-muted-foreground">Traditional Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <StatBar label="Academics" value={80} />
                    <StatBar label="Activities" value={65} />
                    <StatBar label="Strategy" value={20} />
                </CardContent>
            </Card>
            {/* RIGHT: Dynamic NORO Dashboard */}
            <Card className="bg-card/80 border-primary/50 shadow-lg shadow-primary/10 h-fit">
                 <CardHeader className="pb-2">
                    <CardTitle className="text-base text-primary flex items-center gap-2">
                        <Compass className="h-4 w-4"/> NORO Profile
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <StatBar label="Cognitive Rigor" value={92} isDynamic />
                    <StatBar label="Impact Quantification" value={85} isDynamic />
                    <StatBar label="Narrative Cohesion" value={95} isDynamic />
                </CardContent>
            </Card>
        </div>
    );
};

const ProcessingEngineVisual = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const steps = ["Academic Analysis", "EC Evaluation", "Leadership Scoring", "Narrative Synthesis"];

    return (
        <Card ref={ref} className="bg-card/50 p-6 h-full flex flex-col justify-center">
            <h4 className="text-center font-headline text-lg text-primary mb-4">NORO Processing Engine</h4>
            <div className="space-y-4">
                {steps.map((step, i) => (
                    <motion.div 
                        key={step} 
                        className="flex items-center gap-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : -20 }}
                        transition={{ duration: 0.5, delay: i * 0.3 + 0.2 }}
                    >
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: isInView ? 1 : 0 }}
                            transition={{ duration: 0.3, delay: i * 0.3 + 0.8 }}
                            className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center"
                        >
                            <Check className="h-3 w-3 text-white" />
                        </motion.div>
                        <p className="text-muted-foreground">{step}</p>
                        <div className="flex-grow h-1 bg-muted rounded-full overflow-hidden">
                            <motion.div 
                                className="h-1 bg-primary rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: isInView ? '100%' : 0 }}
                                transition={{ duration: 0.5, delay: i * 0.3 + 0.5 }}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>
        </Card>
    );
};

const RecipeVisual = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const layers = [
        { name: "Raw Data", color: "border-muted-foreground/30 bg-card/20", icon: BarChart3 },
        { name: "NORO Engine", color: "border-primary/50 bg-primary/10", icon: BrainCircuit },
        { name: "Strategic Insights", color: "border-green-400/50 bg-green-400/10", icon: Lightbulb },
    ];
    return (
        <div ref={ref} className="w-full h-full flex flex-col justify-center items-center p-8 space-y-4">
            {layers.map((layer, i) => (
                 <motion.div
                    key={layer.name}
                    className={cn("w-full p-4 rounded-lg border flex items-center justify-center gap-3 text-foreground", layer.color)}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{
                        opacity: isInView ? 1 : 0,
                        x: isInView ? 0 : -50,
                    }}
                    transition={{ duration: 0.7, delay: 0.2 + i * 0.2, ease: [0.25, 1, 0.5, 1] }}
                 >
                    <layer.icon className="h-6 w-6"/>
                    <span className="font-headline text-lg">{layer.name}</span>
                </motion.div>
            ))}
        </div>
    );
};

const MentorNetworkVisual = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const studentNode = { x: 50, y: 150 };
    const mentors = [
        { x: 250, y: 50, name: "Stanford", field: "CS" },
        { x: 250, y: 150, name: "IIT Bombay", field: "MechE" },
        { x: 250, y: 250, name: "LSR", field: "Econ" },
    ];
    const lineVariant = {
        hidden: { pathLength: 0 },
        visible: { pathLength: 1, transition: { duration: 1, ease: "easeInOut" } }
    };

    return (
        <div ref={ref} className="w-full h-full flex items-center justify-center">
            <svg viewBox="0 0 300 300" className="w-full h-full">
                {/* Lines */}
                {mentors.map((mentor, i) => (
                    <motion.line
                        key={`line-${i}`}
                        x1={studentNode.x} y1={studentNode.y}
                        x2={mentor.x} y2={mentor.y}
                        stroke="hsl(var(--primary))" strokeOpacity="0.5"
                        variants={lineVariant}
                        initial="hidden"
                        animate={isInView ? "visible" : "hidden"}
                        transition={{ duration: 1, delay: i * 0.2 }}
                    />
                ))}
                {/* Nodes */}
                <motion.g initial={{ scale: 0 }} animate={{ scale: isInView ? 1 : 0 }} transition={{ duration: 0.5 }}>
                    <circle cx={studentNode.x} cy={studentNode.y} r="25" fill="hsl(var(--primary))" />
                    <text x={studentNode.x} y={studentNode.y} dy="4" textAnchor="middle" fill="hsl(var(--primary-foreground))" fontSize="10" fontWeight="bold">You</text>
                </motion.g>
                {mentors.map((mentor, i) => (
                     <motion.g key={`mentor-${i}`} initial={{ scale: 0 }} animate={{ scale: isInView ? 1 : 0 }} transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}>
                        <circle cx={mentor.x} cy={mentor.y} r="35" fill="hsl(var(--card))" stroke="hsl(var(--border))" />
                        <text x={mentor.x} y={mentor.y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontWeight="bold">{mentor.name}</text>
                        <text x={mentor.x} y={mentor.y + 8} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8">{mentor.field} Match</text>
                    </motion.g>
                ))}
            </svg>
        </div>
    );
}

const PipelineVisual = () => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const steps = ["Profile", "Strategy", "Execution", "Results"];
    return (
         <div ref={ref} className="w-full h-full flex flex-col justify-center items-center p-8">
            <div className="flex items-center">
            {steps.map((step, i) => (
                <React.Fragment key={step}>
                    <motion.div 
                        className="p-4 rounded-lg border bg-card/50 text-center"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: isInView ? 1 : 0, scale: isInView ? 1 : 0.8 }}
                        transition={{ duration: 0.5, delay: i * 0.3 }}
                    >
                        <p className="font-headline text-primary">{step}</p>
                    </motion.div>
                    {i < steps.length - 1 && (
                         <motion.div 
                            className="w-12 h-px bg-border"
                            initial={{ scaleX: 0, opacity: 0 }}
                            animate={{ scaleX: isInView ? 1 : 0, opacity: isInView ? 1 : 0 }}
                            transition={{ duration: 0.5, delay: i * 0.3 + 0.3 }}
                            style={{ transformOrigin: 'left' }}
                         />
                    )}
                </React.Fragment>
            ))}
            </div>
        </div>
    );
};


// =======================================================================
// PART 2: PAGE SECTIONS WITH NEW VISUALS
// =======================================================================

const HeroSection = () => (
     <motion.section 
        variants={sectionVariant}
        initial="hidden"
        animate="visible"
        className="py-20 md:py-32 px-4 text-center"
    >
        <motion.h1 variants={itemVariant} className="text-4xl md:text-6xl font-headline tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
            See Where You Stand. Before You Apply.
        </motion.h1>
         <motion.p variants={itemVariant} className="mt-4 text-lg font-semibold text-primary">
            For the students. By the students. Of the students.
        </motion.p>
        <motion.p variants={itemVariant} className="mt-6 md:text-xl text-[#B2A89F] max-w-3xl mx-auto">
            Noro analyzes 9+ core admission dimensions across academics, rigor, leadership, impact, and scholarship elasticity to give you structured clarity.
        </motion.p>
        <motion.div variants={itemVariant} className="mt-10 flex justify-center gap-4">
            <Button
                onClick={() => document.getElementById('simulation')?.scrollIntoView()}
                variant="default"
                size="lg"
            >
                Run Live Simulation
            </Button>
            <Button asChild variant="outline" size="lg">
                <Link href="/login/student">Get Started</Link>
            </Button>
        </motion.div>
    </motion.section>
);

const WhyNoroSection = () => (
    <motion.section
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                 <motion.div variants={itemVariant} className="md:order-2">
                    <ComparisonVisual />
                </motion.div>
                <motion.div variants={itemVariant} className="md:order-1">
                    <h2 className="text-3xl md:text-4xl font-headline">The Problem: Random Profiles Don't Win.</h2>
                    <p className="mt-4 text-lg text-muted-foreground">Most students build a scattered collection of activities and grades with no overarching strategy. This leaves admissions officers confused and unimpressed. NORO replaces randomness with a data-driven, goal-oriented path.</p>
                </motion.div>
            </div>
        </div>
    </motion.section>
);

const HowItWorksSection = () => (
     <motion.section
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
             <div className="grid md:grid-cols-2 gap-12 items-center">
                 <motion.div variants={itemVariant}>
                    <ProcessingEngineVisual />
                </motion.div>
                 <motion.div variants={itemVariant}>
                    <h2 className="text-3xl md:text-4xl font-headline">Our Solution: An Intelligence Layer for Your Ambition.</h2>
                    <p className="mt-4 text-lg text-muted-foreground">NORO's proprietary engine analyzes your entire profile—academics, activities, leadership, and narrative—across 50+ parameters. It benchmarks you against proven data from T20 admits to create a personalized, high-impact roadmap.</p>
                </motion.div>
            </div>
        </div>
    </motion.section>
);

const RecipeSection = () => (
     <motion.section
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                 <motion.div variants={itemVariant} className="md:order-2">
                    <RecipeVisual />
                </motion.div>
                 <motion.div variants={itemVariant} className="md:order-1">
                    <h2 className="text-3xl md:text-4xl font-headline">The NORO Recipe: From Data to Insight.</h2>
                    <p className="mt-4 text-lg text-muted-foreground">Our advantage lies in our 3-layer system. We process raw data through our proprietary NORO Engine, which then generates actionable strategic insights. This is not just a checklist; it's a dynamic intelligence system.</p>
                </motion.div>
            </div>
        </div>
    </motion.section>
);


const MentorMatchingSection = () => (
    <motion.section 
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <motion.div variants={itemVariant}>
                     <MentorNetworkVisual />
                </motion.div>
                <motion.div variants={itemVariant}>
                    <h2 className="text-3xl md:text-4xl font-headline">Learn from those who have already done it.</h2>
                    <p className="mt-4 text-lg text-muted-foreground">NORO connects you with mentors from top-tier universities. Our matching isn't random—it's engineered.</p>
                    <p className="mt-4 text-lg text-primary font-semibold">We match you using both quantitative data from your profile and qualitative alignment on your goals.</p>
                     <Button asChild size="lg" className="mt-8">
                        <Link href="/login/student">Find Your Mentor <ArrowRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </motion.div>
            </div>
        </div>
    </motion.section>
);

const DifferentiationSection = () => (
     <motion.section
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                 <motion.div variants={itemVariant} className="md:order-2">
                    <PipelineVisual />
                </motion.div>
                <motion.div variants={itemVariant} className="md:order-1">
                    <h2 className="text-3xl md:text-4xl font-headline">A Structured Path to Differentiation.</h2>
                    <p className="mt-4 text-lg text-muted-foreground">We guide you through a clear pipeline: building a strong Profile, defining a sharp Strategy, ensuring disciplined Execution, and achieving measurable Results. This structured approach is what sets NORO students apart.</p>
                </motion.div>
            </div>
        </div>
    </motion.section>
);


const CostComparisonSection = () => (
    <motion.section
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="py-20 md:py-28 px-4"
    >
        <div className="container mx-auto">
            <motion.div variants={itemVariant} className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-headline">Intelligence is no longer a luxury.</h2>
                <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                    Elite college counseling can cost lakhs. We believe strategic guidance should be accessible to every ambitious student.
                </p>
                <div className="mt-2 border-b-2 border-primary w-24 mx-auto"></div>
            </motion.div>
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 items-end">
                <motion.div variants={itemVariant} className="text-center p-6 border border-border rounded-lg bg-card/30">
                    <h3 className="text-2xl font-headline text-muted-foreground">Traditional Counseling</h3>
                    <div className="h-48 flex items-end justify-center mt-4">
                        <motion.div
                            initial={{ height: 0 }}
                            whileInView={{ height: '100%' }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="w-24 bg-muted/50 rounded-t-lg"
                        />
                    </div>
                    <p className="text-3xl font-bold mt-4">₹1,50,000 - ₹5,00,000</p>
                    <p className="text-sm text-muted-foreground">for a package</p>
                </motion.div>
                <motion.div variants={itemVariant} className="text-center p-6 border-2 border-primary rounded-lg bg-card/80 shadow-glow-primary">
                    <h3 className="text-2xl font-headline text-primary">NORO Platform</h3>
                    <div className="h-48 flex items-end justify-center mt-4">
                        <motion.div
                             initial={{ height: 0 }}
                            whileInView={{ height: '15%' }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                            className="w-24 bg-primary rounded-t-lg"
                        />
                    </div>
                    <p className="text-3xl font-bold mt-4">₹2,999</p>
                    <p className="text-sm text-muted-foreground">per year</p>
                </motion.div>
            </div>
        </div>
    </motion.section>
);

const FinalCtaSection = () => (
    <motion.section 
        variants={sectionVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5 }}
        className="py-20 md:py-28 px-4 text-center"
    >
        <motion.h2 variants={itemVariant} className="text-4xl md:text-5xl font-headline tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
            Start Building Your Future Strategically
        </motion.h2>
        <motion.p variants={itemVariant} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Your journey to a top university deserves more than guesswork. It deserves intelligence.
        </motion.p>
        <motion.div variants={itemVariant} className="mt-10 flex justify-center gap-4">
            <Button asChild size="lg">
                <Link href="/login/student">Get Started Free</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
                <Link href="/features">Explore Features</Link>
            </Button>
        </motion.div>
    </motion.section>
);


// --- Main Page Component ---
export default function Home() {
    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground font-sans micro-grid-background">
            <header className="sticky top-0 z-50 flex h-20 items-center px-8 bg-background/80 backdrop-blur-sm border-b border-border">
                <Link href="/" className="flex items-center gap-2 font-headline font-semibold text-3xl text-primary">
                    <Compass className="h-8 w-8" />
                    <span>Noro</span>
                </Link>
                <nav className="ml-auto flex items-center gap-4">
                    <Button variant="ghost" asChild className="text-foreground hover:bg-accent hover:text-accent-foreground animated-underline">
                        <Link href="/features">Our Features</Link>
                    </Button>
                    <Button variant="default" asChild className="shadow-glow-primary">
                        <Link href="/login/student">FOR STUDENTS</Link>
                    </Button>
                    <Button variant="secondary" asChild>
                        <Link href="/login/mentor">FOR MENTORS</Link>
                    </Button>
                </nav>
            </header>

            <main className="flex-1">
                <HeroSection />
                <WhyNoroSection />
                <HowItWorksSection />
                <RecipeSection />
                <DifferentiationSection />
                <MentorMatchingSection />
                <CostComparisonSection />
                
                 <motion.section
                    variants={sectionVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    id="simulation" 
                    className="px-4 py-20 md:py-28 scroll-mt-20"
                >
                     <motion.div variants={itemVariant} className="text-center mb-12">
                         <h2 className="text-3xl md:text-4xl font-headline">See NORO in Action</h2>
                         <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
                             Simulate your profile and get real insights. This is a live demo of our Competitiveness Matrix engine.
                         </p>
                         <div className="mt-2 border-b-2 border-primary w-24 mx-auto"></div>
                    </motion.div>
                    <motion.div variants={itemVariant}>
                        <SimulationWrapper />
                    </motion.div>
                </motion.section>
                
                <FinalCtaSection />
            </main>
            
            <footer className="text-center p-6 text-sm text-muted-foreground border-t border-border bg-background/50">
                © {new Date().getFullYear()} Noro. All Rights Reserved.
            </footer>
        </div>
    );
}

