
'use server';

/**
 * @fileOverview AI agent to estimate the strategic gain of a proposed milestone.
 *
 * - estimateNoroGain - A function that calculates the NORO score gain.
 * - NoroGainEstimatorInput - The input type for the function.
 * - NoroGainEstimatorOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NoroGainEstimatorInputSchema = z.object({
  studentProfileSummary: z.string().describe("A summary of the student's current profile, including key strengths and weaknesses from their NORO matrix."),
  milestoneTitle: z.string().describe("The title of the proposed task or milestone."),
  milestoneDescription: z.string().describe("The description of the proposed task or milestone."),
  targetUniversityProfile: z.string().describe("A summary of the target university's admission model and what they value."),
});
export type NoroGainEstimatorInput = z.infer<typeof NoroGainEstimatorInputSchema>;

const NoroGainEstimatorOutputSchema = z.object({
  estimatedGain: z.number().describe('The estimated gain to the student\'s overall Genome Health Score (0-100 scale) upon completing this milestone.'),
});
export type NoroGainEstimatorOutput = z.infer<typeof NoroGainEstimatorOutputSchema>;

export async function estimateNoroGain(
  input: NoroGainEstimatorInput
): Promise<NoroGainEstimatorOutput> {
  return noroGainEstimatorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'noroGainEstimatorPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
  input: {schema: NoroGainEstimatorInputSchema},
  output: {schema: NoroGainEstimatorOutputSchema},
  prompt: `You are an expert college admissions strategist AI. Your task is to estimate the impact of a single activity on a student's overall profile strength, represented by a "Genome Health Score" on a 0-100 scale.

Analyze the student's current strategic profile, the proposed milestone, and the target university's preferences.

**Student Profile:**
{{{studentProfileSummary}}}

**Proposed Milestone:**
- Title: {{{milestoneTitle}}}
- Description: {{{milestoneDescription}}}

**Target University Profile:**
{{{targetUniversityProfile}}}

Based on this, calculate the estimated numerical gain to the student's Genome Health Score. Consider how this milestone addresses the student's weakest areas and aligns with the university's values. A high-impact milestone that fills a major gap for a specific university should yield a higher gain. Return only the estimated numerical gain.`,
});

const noroGainEstimatorFlow = ai.defineFlow(
  {
    name: 'noroGainEstimatorFlow',
    inputSchema: NoroGainEstimatorInputSchema,
    outputSchema: NoroGainEstimatorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
