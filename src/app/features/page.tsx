
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Compass, FileText, BrainCircuit, Rocket, Crosshair, GanttChartSquare, Target, Trophy, ClipboardList, Landmark, Bot, Briefcase, User, GraduationCap } from 'lucide-react';
import Link from 'next/link';

const features = [
    {
        icon: Rocket,
        title: "Strategic Genome Map™",
        description: "Visualizes your 5-layer strategic identity—from academic structure to competitive alignment—providing a deep, data-driven view of your profile.",
        details: "The Genome Map is your central command. It scores you across six core dimensions: Cognitive Rigor, Impact Quantification, Narrative Coherence, Competitive Differentiation, Institutional Fit, and Momentum Vector. This allows you to see, at a glance, where your profile is strong and where you need to focus your efforts. Every input you provide, from grades to activities, refines this map in real-time."
    },
    {
        icon: BrainCircuit,
        title: "Competitive Intelligence Engine",
        description: "Leverages a massive graph database of extracurriculars to provide strategic gap analysis and identify high-impact opportunities that others miss.",
        details: "Instead of just listing activities, our engine understands them. It knows that winning a national hackathon has a different weight than being a club member. It uses this intelligence to benchmark your profile against thousands of anonymized data points from successful applicants, showing you exactly what it takes to be competitive for a T20 school."
    },
    {
        icon: Crosshair,
        title: "Strategic Gap Radar",
        description: "Instantly shows where to focus your efforts by comparing your profile against top university benchmarks across 9 core dimensions.",
        details: "The Gap Radar is your personal benchmarking tool. It takes the median profile of an admitted student at your target university (e.g., Harvard, Stanford) and overlays your own 9-pillar profile. The visual 'gaps' immediately show you whether you need to focus on 'Academic Depth', 'Leadership Centrality', 'Initiative Density', or another core pillar to become a stronger applicant."
    },
    {
        icon: Target,
        title: "Scholarship Win Probability Engine",
        description: "Transforms scholarship hunting into a strategic calculation using Monte Carlo simulations to estimate win probability and expected financial value.",
        details: "Stop wasting time on scholarships you have no chance of winning. Our engine analyzes a scholarship's criteria, its historical selectivity, and your unique profile to generate a 'Win Probability %' and an 'Expected Financial Value'. This allows you to focus your application efforts where they will have the highest return on investment."
    },
    {
        icon: GanttChartSquare,
        title: "Strategic Evolution Timeline",
        description: "An animated highway visualizing your strategic journey from Grade 8 to 12, highlighting acceleration, plateaus, and pivotal moments.",
        details: "Your application is a story told over four years. The Timeline visualizes this narrative, showing how your skills and impact have grown over time. It helps you identify periods of stagnation and plan 'pivotal moments'—key achievements that can significantly alter your admissions trajectory."
    },
     {
        icon: ClipboardList,
        title: "Extracurriculars & EC Booster",
        description: "Track all your activities and use our AI 'EC Evolution Engine' to transform them into their most impressive, impactful versions.",
        details: "Don't just list what you did; show the impact you made. Our platform helps you manage every activity. The EC Booster, an AI co-pilot, can take a simple description like 'Member of Robotics Club' and suggest an evolved version like 'Lead Design Engineer, VEX Robotics Competition Team', along with the key actions you need to take to make it a reality."
    },
    {
        icon: Trophy,
        title: "Brag Sheet Generator",
        description: "Automatically compiles your entire profile—academics, activities, awards, and insights—into a professional, one-page document for your recommenders.",
        details: "Make it easy for your teachers and counselors to write you a stellar letter of recommendation. The Brag Sheet provides a comprehensive, well-organized summary of your entire high school career, ensuring they have all the information they need to advocate for you effectively."
    },
    {
        icon: Landmark,
        title: "Financial Planner & Risk Engine",
        description: "A sophisticated financial modeling tool that stress-tests your college funding plan against inflation, FX volatility, and scholarship uncertainty.",
        details: "Understand the true cost of your education. The planner estimates your 4-year net cost for each university on your list and allows you to run scenarios. The Risk Hedging Engine calculates a 'Financial Stress Index' to show you how fragile your plan is to changing economic conditions."
    },
    {
        icon: Bot,
        title: "AI Acceptance Simulator",
        description: "Run live simulations to see how improving your GPA, test scores, or extracurriculars could impact your admission chances at specific universities.",
        details: "Our simulator uses a model trained on admissions data to provide a real-time probability score. It's the ultimate 'what-if' tool, allowing you to understand the marginal gain of every potential action, from retaking the SAT to starting a new project."
    },
     {
        icon: Briefcase,
        title: "Career Explorer",
        description: "Explore detailed profiles on top careers, including job growth, salary expectations, required skills, and the best university programs to get you there.",
        details: "Connect your high school journey to your future career. The Career Explorer provides a deep dive into various professions, helping you align your intended major and activities with your long-term goals. It even suggests high-impact ECs to strengthen your profile for a specific career path."
    },
    {
        icon: User,
        title: "Intelligent Mentor Matching",
        description: "Connect with mentors from top universities who are matched to you based on quantitative data and qualitative alignment.",
        details: "Find the right guide for your journey. Our system goes beyond just university names. It analyzes your academic profile, your learning style, and your personality traits to calculate a 'Synergy Score' with our pool of elite mentors, ensuring you get advice from someone who truly understands your path."
    },
    {
        icon: GraduationCap,
        title: "Academic Intelligence Center",
        description: "A central hub to track your grades, analyze your academic trajectory, and measure your performance against different curriculum standards.",
        details: "Go beyond a simple GPA. Our Academic Center calculates your 'Academic Core Index'—a holistic score based on performance, rigor, and trend. It helps you understand your strengths and weaknesses, whether you're in an IB, CBSE, or AP curriculum."
    }
];


export default function FeaturesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0F1115] text-white font-sans">
      <header className="sticky top-0 z-50 flex h-20 items-center px-8 bg-[#0A0A0D]/80 backdrop-blur-sm border-b border-white/10">
        <Link href="/" className="flex items-center gap-2 font-headline font-semibold text-3xl text-[#F8C267]">
          <Compass className="h-8 w-8" />
          <span>Noro</span>
        </Link>
        <nav className="ml-auto flex items-center gap-4">
            <Button variant="ghost" asChild className="text-white hover:bg-white/10 hover:text-white">
                <Link href="/#simulation">Live Demo</Link>
            </Button>
            <Button variant="outline" asChild className="border-[#F8C267]/50 text-[#F8C267] hover:bg-[#F8C267]/10 hover:text-[#F8C267]">
                <Link href="/login/student">Get Started</Link>
            </Button>
        </nav>
      </header>

      <main className="flex-1 py-20 md:py-28 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-headline tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
              The NORO Intelligence Layer
            </h1>
            <p className="mt-4 md:text-xl text-[#B2A89F] max-w-3xl mx-auto">
              An ecosystem of interconnected tools designed to provide unparalleled strategic clarity for your entire college application journey.
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full max-w-4xl mx-auto space-y-4">
            {features.map((feature, index) => (
              <AccordionItem value={`item-${index}`} key={index} className="bg-card/50 border-white/10 rounded-lg transition-all hover:bg-card/70 hover:border-primary/20">
                <AccordionTrigger className="p-6 text-left hover:no-underline">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-full bg-primary/10 text-primary">
                        <feature.icon className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-headline text-foreground">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{feature.description}</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <p className="text-muted-foreground border-l-2 border-primary pl-4">{feature.details}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </main>

      <footer className="text-center p-6 text-sm text-[#B2A89F] border-t border-white/10 bg-black/30">
          © {new Date().getFullYear()} Noro. All Rights Reserved.
      </footer>
    </div>
  );
}
