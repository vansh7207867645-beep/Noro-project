
import type { LucideIcon } from "lucide-react";
import type { ECDomain } from "./ec-data";

export type EC = {
  id: string;
  title: string;
  description: string;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Tier 4';
  boost?: any; 
  progress?: number; // 0-100
  role?: string; // e.g., 'President', 'Member', 'Founder'
  domain?: ECDomain;
  grade: number; 
  startDate?: string;
  dueDate?: string;
};

export type GradeECs = { [key: string]: EC[] };

export type Award = {
  id: string;
  title: string;
};

export type Skill = {
  id: string;
  title: string;
};

export type Insight = {
  id: string;
  text: string;
};

// V4.0 STRATEGIC INTELLIGENCE MATRIX
export type StrategicDimension = {
    name: 'Cognitive Rigor' | 'Impact Quantification' | 'Narrative Coherence' | 'Competitive Differentiation' | 'Institutional Fit' | 'Momentum Vector';
    score: number; // 0-100
    percentile: number; // 0-100
    momentum: 'up' | 'down' | 'flat';
    gap: number; // vs Top 10%
    
    // For the intelligence drawer
    metrics: { name: string; value: string | number; description: string }[];
    elasticity: number; // 0-1
    dependencyWeight: { dimension: string; weight: number }[];
    leverageActions: string[];
    history: { month: string; score: number }[];
    sensitivity: number; // +/- impact of 10% effort
    stabilityIndex: number;
    trend: number;
};

export type StrategicIntelligenceMatrix = {
    cognitiveRigor: StrategicDimension;
    impactQuantification: StrategicDimension;
    narrativeCoherence: StrategicDimension;
    competitiveDifferentiation: StrategicDimension;
    institutionalFit: StrategicDimension;
    momentumVector: StrategicDimension;
};


export const CURRICULUM_OPTIONS = [
    'IB DP', 'IB MYP', 'CBSE', 'ICSE', 'IGCSE', 'A Levels', 'American Curriculum', 'Other'
] as const;

export type AcademicSystem = (typeof CURRICULUM_OPTIONS)[number];

export type CourseRigor = 'Standard' | 'Advanced' | 'High';
export type CompetitiveExam = 'SAT' | 'ACT' | 'JEE' | 'NEET';

export type Subject = {
  name: string;
  score: number;
  maxScore: number;
  rigor: 'Standard' | 'HL' | 'AP' | 'Advanced';
  category: 'STEM' | 'Humanities' | 'Business' | 'Arts' | 'Language' | 'Other';
}

export type Grade = {
  curriculum: AcademicSystem;
  subjects: Subject[];
  calculatedTotal?: number;
  normalizedScore?: number;
}

export type GradeHistory = {
  "8"?: Grade;
  "9"?: Grade;
  "10"?: Grade;
  "11"?: Grade;
  "12"?: Grade;
}

export type Student = {
  id?: string;
  name: string;
  preferredName?: string;
  email?: string;
  avatarUrl?: string;
  grade: number;
  school?: string;
  country?: string;
  profileCompletion: number;
  engineVersion?: number;
  
  academicSystem?: AcademicSystem;

  satScore?: number;
  actScore?: number;
  gpa?: number;

  interests: string[];
  careerAspirations: string[];
  extracurriculars: GradeECs;
  grades: GradeHistory;
  awards?: Award[];
  skills?: Skill[];
  insights?: Insight[];
  academicInterests?: string;

  // New V4 Strategic Matrix
  genomeHealthScore?: number;
  strategicMatrix?: StrategicIntelligenceMatrix;
  noroPillars?: NoroPillars;
  
  // Mentor relation
  assignedMentorId?: string;
};

export type Mentor = {
  id: string;
  name:string;
  university: string;
  year: "Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate";
  major: string;
  avatarUrl?: string;
  expertise: string[];
  rating?: number;
  reviews?: number;
  price?: number;
  isAvailable?: boolean;
  synergyScore?: number;
  status: "Active" | "Pending";
  assignedStudents: string[];
};

export type Scholarship = {
  id: string;
  title: string;
  provider: string;
  amount: number;
  deadline: string;
  description: string;
  eligibility: string[];
  progress?: number;
  status?: "Not Started" | "In Progress" | "Submitted" | "Decision Recieved";
};

export type TaskStatus = 'ToDo' | 'InProgress' | 'Done' | 'Cancelled';

export type TaskCategory = 
  | "Academics" 
  | "Extracurriculars" 
  | "Intellectual Depth" 
  | "Awards & Recognition" 
  | "College Strategy" 
  | "Scholarships" 
  | "Essays" 
  | "Mentor Actions" 
  | "Leadership"
  | "Research"
  | "Community"
  | "Innovation"
  | "Entrepreneurship"
  | "Creative"
  | "Athletics"
  | "Other";

export type Task = {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  status: TaskStatus;
  progress: number; // 0-100
  dueDate?: string; // Can serve as end date
  isGenerated?: boolean;
  grade: number;
  
  // New fields for Strategic Milestones
  startDate?: string;
  duration?: string;
  impact?: 'Low' | 'Medium' | 'High';
  isMultiYear?: boolean;
  differentiation?: string;

  // NORO Contribution (simulated)
  noroContribution?: {
      leadership: number;
      impact: number;
      differentiation: number;
  }
};

export type TimelineEvent = {
  id: number;
  title: string;
  description: string;
  category: "Academics" | "Testing" | "Application" | "Career" | "Custom";
  completed: boolean;
  date?: string; 
};


export type Roadmap = {
  [key: string]: TimelineEvent[];
};

export type NavItem = {
  href: string;
  title: string;
  icon: LucideIcon;
};

// Simplified for the new model
export type CollegeApplication = {
  id: string;
  name: string;
  progress?: number;
  status?: string;
  selectedECIds?: string[];
  essay?: string;
  major?: string;
  studentId?: string;
};

// This contains a slimmed down version of the 9-pillar model for the radar chart specifically
export type NoroPillars = {
    academicDepth: number;
    academicConsistency: number;
    intellectualArchitecture: number;
    researchPenetration: number;
    leadershipCentrality: number;
    initiativeDensity: number;
    competitiveAlignment: number;
    strategicMomentum: number;
    executionReliability: number;
};


export type University = {
    id: string;
    name: string;
    country: string;
    region: string;
    programs: string[];
    competitivenessIndex: number;
    applicationModel: 'Holistic' | 'Academic Dominant' | 'Subject Specific' | 'Test Heavy';
    evaluationWeights: {
        academics: number;
        subjectRigor: number;
        majorAlignment: number;
        achievements: number;
        leadership: number;
        narrative: number;
        tests: number;
        research: number;
    };
    admittedAxisAverages: NoroPillars;
    testsRequired: {
        SAT: boolean;
        ACT: boolean;
    };
    gradePreference: {
        IB?: { min: number };
        US?: { min: number };
        CBSE?: { minPercent: number };
        Cambridge?: { A_star_required: boolean };
    };
    holistic: boolean;
    currency: 'USD' | 'CAD' | 'GBP' | 'AUD' | 'SGD' | 'INR';
    baseTuition: number;
    additionalAcademicFees: number;
    accommodation: {
        onCampus: number;
        offCampusShared: number;
    };
    costOfLivingIndex: 'Low' | 'Medium' | 'High';
    healthInsurance: number;
    financialAid: {
        needBased: {
            low: string;
            medium: string;
            high: string;
        };
        meritScholarships: {
            minGpa: number;
            avgAmount: number;
        } | false;
    };
};


export type CollegeScholarship = {
  name: string;
  type: string;
  amount_min_usd?: number;
  amount_max_usd?: number;
  coverages: string[];
  eligibility: string[];
  application_deadline: string | null;
  application_process: string;
  apply_link: string;
  notes: string;
  documentation_required?: string[];
  renewal?: string;
  renewal_frequency?: string;
  collegeName?: string;
};


export type Suggestion = {
  id: string;
  title: string;
  category: 'Academic' | 'Career' | 'Skill' | 'Soft Skill' | 'Extracurricular';
  description: string;
  tier: 'High Impact' | 'Medium Impact' | 'Foundation';
  careers: string[];
  gap: 'Research' | 'Leadership' | 'Community Impact' | 'Academic Distinction';
};

export const CAREER_OPTIONS = [
  "Software Engineer",
  "Data Scientist",
  "Product Manager",
  "Investment Banker",
  "Management Consultant",
  "Doctor (Physician)",
  "Lawyer",
  "Marketing Manager",
  "Graphic Designer",
  "Architect",
  "Mechanical Engineer",
  "Civil Engineer",
  "Biomedical Engineer",
  "Research Scientist",
  "UX/UI Designer",
  "Financial Analyst",
  "Accountant",
  "Human Resources Manager",
  "Teacher/Professor",
  "Journalist",
  "Aerospace Engineer",
  "Actuary",
  "Artist",
  "Brand Manager",
  "Chef",
  "Chemical Engineer",
  "Clinical Psychologist",
  "Economist",
  "Environmental Scientist",
  "Fashion Designer",
  "Film Director",
  "Foreign Service Officer",
  "Game Developer",
  "Interior Designer",
  "Marine Biologist",
  "Nurse Practitioner",
  "Pharmacist",
  "Physical Therapist",
  "Robotics Engineer",
  "Veterinarian",
];

export type CareerUniversity = {
    name: string;
    program: string;
    acceptanceRate: string;
    requirements: string[];
}

export type SuggestedEC = {
    title: string;
    description: string;
    tier: 'High Impact' | 'Medium Impact' | 'Foundation';
}

export type CareerInfo = {
    title: string;
    description: string;
    relevance: string;
    jobGrowth: string;
    competitionLevel: 'Low' | 'Medium' | 'High';
    avgSalary: string;
    roi: string;
    qualityOfLife: string;
    universities: CareerUniversity[];
    topCompanies: { name: string; avgSalary: string; }[];
    suggestedECs: SuggestedEC[];
}

export type StudentScholarship = {
    studentId: string;
    scholarshipId: string;
    savedAt: string;
    status: "Not Started" | "In Progress" | "Submitted" | "Awarded" | "Rejected";
    progress: number;
};

export type CuratedEC = {
  id: string;
  domain: ECDomain;
  title: string;
  tier: 1 | 2 | 3 | 4;
  selectivity: number; // 1-10 (10 is most selective)
  impactScale: 'Local' | 'State' | 'National' | 'International';
  leadership: number; // 1-10
  duration: number; // 1-10 (proxy for hours/years)
  initiative: number; // 1-10
};
