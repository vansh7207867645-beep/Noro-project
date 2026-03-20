
'use server';

/**
 * @fileOverview AI-powered tool that computes a probability score based on student’s GPA, test scores, extracurriculars and essays.
 *
 * - acceptanceProbabilitySimulator - A function that calculates the acceptance probability.
 * - AcceptanceProbabilitySimulatorInput - The input type for the acceptanceProbabilitySimulator function.
 * - AcceptanceProbabilitySimulatorOutput - The return type for the acceptanceProbabilitySimulator function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AcceptanceProbabilitySimulatorInputSchema = z.object({
  gpa: z
    .number()
    .describe('The student GPA.'),
  testScores: z.number().describe('The student test scores (e.g. SAT equivalent).'),
  extracurriculars: z
    .string()
    .describe('The student extracurricular activities.'),
  essays: z.string().describe('The student essays.'),
  careerAspirations: z.array(z.string()).optional().describe('The student\'s chosen career aspirations (e.g., ["Software Engineer", "Doctor"]). This should heavily influence the recommended universities.'),
});
export type AcceptanceProbabilitySimulatorInput = z.infer<
  typeof AcceptanceProbabilitySimulatorInputSchema
>;

const AcceptanceProbabilitySimulatorOutputSchema = z.object({
  probability: z
    .number()
    .describe(
      'The probability of acceptance to a suitable university, expressed as a number between 0 and 1.'
    ),
  insights: z
    .string()
    .describe(
      'Insights into the factors influencing the acceptance probability. This should also include a list of 3-5 recommended universities (reach, match, and safety) that are strong fits for the provided career aspirations.'
    ),
});
export type AcceptanceProbabilitySimulatorOutput = z.infer<
  typeof AcceptanceProbabilitySimulatorOutputSchema
>;

export async function acceptanceProbabilitySimulator(
  input: AcceptanceProbabilitySimulatorInput
): Promise<AcceptanceProbabilitySimulatorOutput> {
  return acceptanceProbabilitySimulatorFlow(input);
}

const acceptanceProbabilitySimulatorPrompt = ai.definePrompt({
  name: 'acceptanceProbabilitySimulatorPrompt',
  input: {schema: AcceptanceProbabilitySimulatorInputSchema},
  output: {schema: AcceptanceProbabilitySimulatorOutputSchema},
  prompt: `You are an expert college admissions counselor AI. Your task is to compute an acceptance probability score and provide actionable advice based on a student's profile.

  The student's profile is as follows:
  - GPA: {{{gpa}}}
  - Test Scores (SAT Equivalent): {{{testScores}}}
  - Extracurriculars: {{{extracurriculars}}}
  - Essays: {{{essays}}}
  - Career Aspirations: {{#each careerAspirations}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Based on this complete profile, perform the following actions:
  1.  Calculate an overall probability of acceptance to a selective university that is a good fit for their profile. The probability should be a number between 0 and 1.
  2.  Provide detailed insights into the factors influencing this probability. Be specific about strengths and weaknesses.
  3.  CRITICAL: Based *heavily* on their stated Career Aspirations, recommend a list of 3-5 specific universities. These universities must have strong programs related to the student's career goals. Categorize them as "Reach", "Match", and "Safety". For example, if the aspiration is "Software Engineer", you should recommend universities known for Computer Science like Carnegie Mellon, MIT, or Georgia Tech. If it's "Investment Banker", recommend schools like Wharton (UPenn) or NYU Stern.
`,
});

const acceptanceProbabilitySimulatorFlow = ai.defineFlow(
  {
    name: 'acceptanceProbabilitySimulatorFlow',
    inputSchema: AcceptanceProbabilitySimulatorInputSchema,
    outputSchema: AcceptanceProbabilitySimulatorOutputSchema,
  },
  async input => {
    const {output} = await acceptanceProbabilitySimulatorPrompt(input);
    return output!;
  }
);
