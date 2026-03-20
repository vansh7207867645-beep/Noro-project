

import type { Student, CollegeApplication, University, Task, GradeHistory, StrategicIntelligenceMatrix, StrategicDimension, EC, NoroPillars } from './types';
import { normalizeScore } from './academics';

const MOCK_COHORT_AVG = 75;
const MOCK_TOP_10_PERCENT_GAP = 15;

function createDimension(name: StrategicDimension['name'], score: number, momentum: 'up' | 'down' | 'flat' = 'flat'): StrategicDimension {
    const roundedScore = Math.round(Math.min(100, Math.max(0, score)));
    const trend = Math.random() * 10 - 5; // -5 to +5
    return {
        name: name,
        score: roundedScore,
        percentile: Math.round(roundedScore * 0.8 + Math.random() * 15),
        momentum: momentum,
        gap: Math.round(Math.max(0, (MOCK_COHORT_AVG + MOCK_TOP_10_PERCENT_GAP) - roundedScore)),
        metrics: [
            { name: "Raw Score", value: roundedScore, description: "Base calculated value." },
            { name: "Volatility", value: `${(Math.random() * 10).toFixed(1)}%`, description: "Consistency of inputs." }
        ],
        elasticity: Math.random() * 0.5 + 0.1,
        dependencyWeight: [],
        leverageActions: ["Focus on core subject grades.", "Increase course rigor."],
        history: [
            { month: "Jan", score: roundedScore - trend * 2 },
            { month: "Feb", score: roundedScore - trend },
            { month: "Mar", score: roundedScore },
        ],
        sensitivity: Math.random() * 5 + 2,
        stabilityIndex: Math.round(80 + Math.random() * 20),
        trend: trend,
    };
}


function calculateNoroPillars(student: Student, yearlyAverages: any[], allEcs: EC[]): NoroPillars {
    const gradeSubjects = student.grades ? Object.values(student.grades).flatMap(g => g?.subjects || []) : [];
    
    // 1. Academic Depth & Consistency
    const academicDepthScore = gradeSubjects.length > 0 ? (gradeSubjects.reduce((a, b) => a + normalizeScore(b.score, b.maxScore), 0) / gradeSubjects.length) : 30;
    let academicConsistencyScore = 50;
    if (yearlyAverages.length > 1) {
        const trend = yearlyAverages[yearlyAverages.length - 1].average - yearlyAverages[0].average;
        academicConsistencyScore = 50 + (trend * 1.5);
    }

    // 2. Intellectual Architecture & Research Penetration
    const researchECs = allEcs.filter(ec => ec.domain === 'STEM' || ec.domain === 'Academic Distinction').length;
    const intellectualArchitectureScore = 40 + (researchECs * 10);
    const researchPenetrationScore = 30 + allEcs.filter(ec => ec.title.toLowerCase().includes('research')).length * 15;

    // 3. Leadership & Initiative
    const leadershipRoles = allEcs.filter(ec => ec.role === 'President' || ec.role === 'Founder' || ec.role === 'Captain').length;
    const initiativeRoles = allEcs.filter(ec => ec.role === 'Founder').length;
    const leadershipCentralityScore = 40 + (leadershipRoles * 12);
    const initiativeDensityScore = 30 + (initiativeRoles * 20);

    // 4. Alignment, Momentum, Execution
    const major = student.careerAspirations?.[0]?.toLowerCase() || '';
    let competitiveAlignmentScore = 50;
    if (major.includes('computer') || major.includes('engineer')) {
        if (allEcs.some(ec => ec.domain === 'STEM')) competitiveAlignmentScore += 30;
    }
    const strategicMomentumScore = academicConsistencyScore;
    const executionReliabilityScore = 50; 

    return {
        academicDepth: Math.min(100, academicDepthScore),
        academicConsistency: Math.min(100, academicConsistencyScore),
        intellectualArchitecture: Math.min(100, intellectualArchitectureScore),
        researchPenetration: Math.min(100, researchPenetrationScore),
        leadershipCentrality: Math.min(100, leadershipCentralityScore),
        initiativeDensity: Math.min(100, initiativeDensityScore),
        competitiveAlignment: Math.min(100, competitiveAlignmentScore),
        strategicMomentum: Math.min(100, strategicMomentumScore),
        executionReliability: Math.min(100, executionReliabilityScore),
    };
}


export function generateBaselineMatrix(): { matrix: StrategicIntelligenceMatrix; pillars: NoroPillars } {
    const matrix: StrategicIntelligenceMatrix = {
        cognitiveRigor: createDimension('Cognitive Rigor', 0),
        impactQuantification: createDimension('Impact Quantification', 0),
        narrativeCoherence: createDimension('Narrative Coherence', 0),
        competitiveDifferentiation: createDimension('Competitive Differentiation', 0),
        institutionalFit: createDimension('Institutional Fit', 0),
        momentumVector: createDimension('Momentum Vector', 0, 'flat'),
    };
    
    const pillars: NoroPillars = {
        academicDepth: 0, academicConsistency: 0, intellectualArchitecture: 0, researchPenetration: 0,
        leadershipCentrality: 0, initiativeDensity: 0, competitiveAlignment: 0, strategicMomentum: 0, executionReliability: 0,
    };

    return { matrix, pillars };
}

// This is a placeholder for the V4.0 Noro Matrix engine.
export const calculateStrategicMatrix = (student: Student | null, institutionalProfile: University, application: CollegeApplication | undefined, tasks: Task[] | null): Student | null => {
    if (!student) return null;
    
    // For new users with no data, return the baseline.
    if (!student.grades && !student.extracurriculars) {
        const { matrix: baselineMatrix, pillars: baselinePillars } = generateBaselineMatrix();
        return {
            ...student,
            genomeHealthScore: 0,
            strategicMatrix: baselineMatrix,
            noroPillars: baselinePillars
        };
    }

    // Create a mutable copy using a more performant shallow copy
    const newStudent: Student = { ...student };

    const allEcs = newStudent.extracurriculars ? Object.values(newStudent.extracurriculars).flat() : [];
    const gradeSubjects = newStudent.grades ? Object.values(newStudent.grades).flatMap(g => g?.subjects || []) : [];
    
    const gradeKeys: (keyof GradeHistory)[] = ["8", "9", "10", "11", "12"];
    const yearlyAverages = gradeKeys.map(key => {
        const grade = newStudent.grades?.[key];
        if (!grade || !grade.subjects || grade.subjects.length === 0) return { grade: key, average: 0 };
        const normalizedScores = grade.subjects.map(s => normalizeScore(s.score, s.maxScore));
        const yearAvg = normalizedScores.reduce((a, b) => a + b, 0) / normalizedScores.length;
        return { grade: key, average: yearAvg };
    }).filter(y => y.average > 0);

    // --- 1. Cognitive Rigor Index (CRI) ---
    const avgScoreComponent = gradeSubjects.length > 0 ? (gradeSubjects.reduce((a, b) => a + normalizeScore(b.score, b.maxScore), 0) / gradeSubjects.length) * 0.5 : 20;
    const rigorMultiplier = gradeSubjects.length > 0 ? gradeSubjects.reduce((sum, s) => {
        if (s.rigor === 'AP' || s.rigor === 'HL') return sum + 1.2;
        if (s.rigor === 'Advanced') return sum + 1.1;
        return sum + 1;
    }, 0) / (gradeSubjects.length) : 1;
    
    let gradeVariance = 0;
    if (yearlyAverages.length > 1) {
        const avg = yearlyAverages.reduce((sum, y) => sum + y.average, 0) / yearlyAverages.length;
        gradeVariance = Math.sqrt(yearlyAverages.reduce((sum, y) => sum + Math.pow(y.average - avg, 2), 0) / yearlyAverages.length);
    }
    const cri = (avgScoreComponent * rigorMultiplier) - (gradeVariance * 1.5);
    const cognitiveRigor = createDimension('Cognitive Rigor', cri);

    // --- 2. Impact Quantification Score (IQS) ---
    const tierWeights = { 'Tier 1': 4, 'Tier 2': 2.5, 'Tier 3': 1.5, 'Tier 4': 1 };
    const roleWeights = { 'Founder': 3, 'President': 2.5, 'Member': 1, 'Intern': 1.5 };
    const impactScore = allEcs.length > 0 ? allEcs.reduce((sum, ec) => {
        const tierWeight = tierWeights[ec.tier] || 1;
        const roleWeight = roleWeights[ec.role as keyof typeof roleWeights] || 1;
        return sum + (tierWeight * roleWeight * (ec.progress || 50) / 100);
    }, 0) : 0;
    const iqs = 20 + (impactScore * 2.5); // Scaled up
    const impactQuantification = createDimension('Impact Quantification', iqs);

    // --- 3. Narrative Coherence Architecture (NCA) ---
    const major = student.careerAspirations?.[0]?.toLowerCase() || '';
    const ecDomains = new Set(allEcs.map(ec => ec.domain));
    let narrativeScore = 30;
    if (major.includes('computer') || major.includes('engineer')) {
        if (ecDomains.has('STEM')) narrativeScore += 40;
        if (ecDomains.has('Academic Distinction')) narrativeScore += 20;
    } else if (major.includes('business') || major.includes('econ')) {
        if (ecDomains.has('Business & Economics')) narrativeScore += 50;
    }
    const nca = narrativeScore;
    const narrativeCoherence = createDimension('Narrative Coherence', nca);

    // --- 4. Competitive Differentiation Density (CDD) ---
    const uniqueRoles = new Set(allEcs.map(ec => ec.role)).size;
    const tier1Count = allEcs.filter(ec => ec.tier === 'Tier 1').length;
    const founderCount = allEcs.filter(ec => ec.role === 'Founder').length;
    const cdd = (tier1Count * 30) + (founderCount * 20) + (uniqueRoles * 3);
    const competitiveDifferentiation = createDimension('Competitive Differentiation', cdd);
    
    // --- 5. Institutional Fit Probability Layer (IFPL) ---
    const uniCompetitiveness = institutionalProfile.competitivenessIndex * 10;
    const gpaEquiv = gradeSubjects.length > 0 ? (gradeSubjects.reduce((a, b) => a + normalizeScore(b.score, b.maxScore), 0) / gradeSubjects.length) : 0;
    const fitScore = 100 - Math.abs(uniCompetitiveness - gpaEquiv) * 2;
    const ifpl = fitScore;
    const institutionalFit = createDimension('Institutional Fit', ifpl);

    // --- 6. Momentum Vector Strength (MVS) ---
    let momentumScore = 50;
    let momentumDir: 'up' | 'down' | 'flat' = 'flat';
    if (yearlyAverages.length > 1) {
        const last = yearlyAverages[yearlyAverages.length - 1].average;
        const first = yearlyAverages[0].average;
        const trend = (last - first);
        momentumScore = 50 + (trend * 2);
        if (trend > 5) momentumDir = 'up';
        else if (trend < -5) momentumDir = 'down';
    }
    const mvs = momentumScore;
    const momentumVector = createDimension('Momentum Vector', mvs, momentumDir);

    const matrix: StrategicIntelligenceMatrix = {
        cognitiveRigor,
        impactQuantification,
        narrativeCoherence,
        competitiveDifferentiation,
        institutionalFit,
        momentumVector,
    };
    
    newStudent.strategicMatrix = matrix;
    newStudent.genomeHealthScore = Math.round(Object.values(matrix).reduce((sum, dim) => sum + dim.score, 0) / 6);
    
    // Also calculate the 9 pillars for the radar chart
    newStudent.noroPillars = calculateNoroPillars(newStudent, yearlyAverages, allEcs);

    return newStudent;
};
