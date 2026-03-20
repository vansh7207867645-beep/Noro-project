import type { GradeHistory } from './types';

export const normalizeScore = (score: number, maxScore: number): number => {
    if (maxScore === 0) return 0;
    return (score / maxScore) * 100;
};

export const calculateOverallGpa = (grades: GradeHistory | undefined): number | null => {
    if (!grades) return null;

    const allSubjects = Object.values(grades).flatMap(grade => grade?.subjects || []);
    if (allSubjects.length === 0) return null;

    const normalizedScores = allSubjects.map(s => normalizeScore(s.score, s.maxScore));
    const averagePercentage = normalizedScores.reduce((a, b) => a + b, 0) / normalizedScores.length;
    
    // Convert percentage to 4.0 GPA scale and cap it at 4.0
    const gpa = Math.min(4.0, (averagePercentage / 100) * 4.0);
    return parseFloat(gpa.toFixed(2));
}
