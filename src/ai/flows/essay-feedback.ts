'use server';

/**
 * @fileOverview An AI agent that provides feedback on college application essays.
 *
 * - getEssayFeedback - A function that analyzes an essay and provides feedback.
 * - EssayFeedbackInput - The input type for the getEssayFeedback function.
 * - EssayFeedbackOutput - The return type for the getEssayFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EssayFeedbackInputSchema = z.object({
  essay: z.string().describe('The full text of the college application essay.'),
  prompt: z.string().describe('The essay prompt the student is responding to (e.g., "Why this college?").'),
});
export type EssayFeedbackInput = z.infer<typeof EssayFeedbackInputSchema>;

const EssayFeedbackOutputSchema = z.object({
  feedback: z
    .string()
    .describe(
      'Constructive feedback on the essay, focusing on clarity, structure, tone, and impact. Provide 2-3 specific suggestions for improvement in a bulleted list.'
    ),
  score: z.number().describe('A score from 1-100 representing the overall quality of the essay.'),
});
export type EssayFeedbackOutput = z.infer<typeof EssayFeedbackOutputSchema>;

export async function getEssayFeedback(
  input: EssayFeedbackInput
): Promise<EssayFeedbackOutput> {
  return essayFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'essayFeedbackPrompt',
  input: {schema: EssayFeedbackInputSchema},
  output: {schema: EssayFeedbackOutputSchema},
  prompt: `You are an expert college admissions counselor providing feedback on a supplemental essay.

The essay prompt is: "{{{prompt}}}"

The student's essay is:
"{{{essay}}}"

Analyze the essay based on the following criteria:
1.  **Clarity and Structure:** Is the essay easy to follow? Does it have a clear beginning, middle, and end?
2.  **Tone and Voice:** Does the student's personality come through? Is the tone appropriate for a college application?
3.  **Impact and Persuasiveness:** Does the essay effectively answer the prompt and leave a lasting impression?

Based on your analysis:
1.  Provide a concise paragraph of overall feedback.
2.  Give 2-3 specific, actionable suggestions for improvement in a bulleted list.
3.  Assign an overall score from 1 to 100.
`,
});

const essayFeedbackFlow = ai.defineFlow(
  {
    name: 'essayFeedbackFlow',
    inputSchema: EssayFeedbackInputSchema,
    outputSchema: EssayFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
