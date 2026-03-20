
'use server';

/**
 * @fileOverview An AI agent that analyzes the narrative cohesion of a student's profile.
 *
 * - narrativeCohesion - A function that analyzes profile alignment.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NarrativeCohesionInputSchema = z.object({
  intendedMajor: z.string().describe("The student's intended college major."),
  ecCategories: z.array(z.string()).describe("A list of categories for the student's main extracurriculars (e.g., 'Research', 'Community Service', 'Arts')."),
  subjects: z.array(z.string()).describe("A list of the student's strongest or favorite subjects."),
});
export type NarrativeCohesionInput = z.infer<typeof NarrativeCohesionInputSchema>;

const NarrativeCohesionOutputSchema = z.object({
  alignmentScore: z.number().min(0).max(100).describe('A score from 0 to 100 representing how well the student’s activities and subjects align with their intended major.'),
  reasoning: z.string().describe('A brief, one-sentence explanation for the score, highlighting strengths or weaknesses.'),
});
export type NarrativeCohesionOutput = z.infer<typeof NarrativeCohesionOutputSchema>;


export async function narrativeCohesion(input: NarrativeCohesionInput): Promise<NarrativeCohesionOutput> {
  // This now calls the real Genkit flow.
  return narrativeCohesionFlow(input);
}


const narrativeCohesionPrompt = ai.definePrompt({
    name: 'narrativeCohesionPrompt',
    model: 'googleai/gemini-1.5-flash-latest',
    input: { schema: NarrativeCohesionInputSchema },
    output: { schema: NarrativeCohesionOutputSchema },
    prompt: `Analyze the following student profile components for narrative cohesion.
      - Intended Major: {{{intendedMajor}}}
      - Extracurricular Categories: {{#each ecCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
      - Key Subjects: {{#each subjects}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

      Based on this, evaluate how well these components align to tell a consistent story.
      A high score means strong alignment (e.g., CS major with robotics club and math/physics subjects). A low score means misalignment (e.g., pre-med major with only arts ECs).
      Provide a score and a concise, one-sentence explanation for the score.`
});


const narrativeCohesionFlow = ai.defineFlow(
  {
    name: 'narrativeCohesionFlow',
    inputSchema: NarrativeCohesionInputSchema,
    outputSchema: NarrativeCohesionOutputSchema,
  },
  async (input) => {
    const { output } = await narrativeCohesionPrompt(input);
    if (!output) {
        throw new Error("Failed to get a valid structured response from the model.");
    }
    return output;
  }
);
