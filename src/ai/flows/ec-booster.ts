
'use server';

/**
 * @fileOverview An AI agent that provides suggestions on how to improve extracurricular activities.
 *
 * - ecBooster - A function that provides suggestions to boost extracurriculars.
 * - EcBoosterInput - The input type for the ecBooster function.
 * - EcBoosterOutput - The return type for the ecBooster function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EcBoosterInputSchema = z.object({
  activity: z.string().describe('The name of the extracurricular activity.'),
  currentTier: z
    .enum(['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'])
    .describe('The current tier of the activity.'),
  currentDescription: z
    .string()
    .describe('The current description of the activity and achievements.'),
});
export type EcBoosterInput = z.infer<typeof EcBoosterInputSchema>;

const EcBoosterOutputSchema = z.object({
  evolvedTitle: z.string().describe("A new, more impactful and strategically worded title for the evolved activity."),
  evolvedDescription: z.string().describe("A new, compelling description for the evolved activity, highlighting greater impact and achievement."),
  nextTier: z
    .enum(['Tier 1', 'Tier 2', 'Tier 3', 'Already Top Tier'])
    .describe('The next tier the student should aim for.'),
  keyActions: z
    .array(z.string())
    .describe(
      'A bulleted list of 2-3 specific, concrete actions the student needs to take to achieve this evolution.'
    ),
});
export type EcBoosterOutput = z.infer<typeof EcBoosterOutputSchema>;

export async function ecBooster(
  input: EcBoosterInput
): Promise<EcBoosterOutput> {
  return ecBoosterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'ecBoosterPrompt',
  input: {schema: EcBoosterInputSchema},
  output: {schema: EcBoosterOutputSchema},
  prompt: `You are an elite college admissions strategist AI, acting as an "EC Evolution Engine". Your task is to transform a student's extracurricular activity into its most impactful, impressive version.

Analyze the following extracurricular activity:
Activity Name: {{{activity}}}
Current Tier: {{{currentTier}}}
Current Description: {{{currentDescription}}}

Your mission is to generate an "Evolved Version" of this activity.

1.  **Rewrite the Title:** Create a new, more powerful \`evolvedTitle\`. Instead of "Member of Robotics Club", think "Lead Design Engineer, VEX Robotics Competition Team".
2.  **Rewrite the Description:** Write a new, compelling \`evolvedDescription\`. Focus on quantifiable impact, leadership, and unique contributions.
3.  **Determine the Next Tier:** Identify the \`nextTier\` the student should aim for. If they are already at Tier 1, the next tier should be 'Already Top Tier'.
4.  **Define Key Actions:** Provide a list of 2-3 concrete, actionable \`keyActions\` the student must complete to justify this evolved activity. For example: "Win a state-level competition," "Mentor 5 junior members," or "Secure $500 in sponsorship."

If the activity is already 'Tier 1' and truly top-tier (e.g., ISEF winner), for the evolved version, focus on mentorship, scaling impact, or publishing research based on the work.
`,
});

const ecBoosterFlow = ai.defineFlow(
  {
    name: 'ecBoosterFlow',
    inputSchema: EcBoosterInputSchema,
    outputSchema: EcBoosterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
