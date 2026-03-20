
'use server';

/**
 * @fileOverview An AI agent that simulates scholarship win probability.
 *
 * - scholarshipWinProbability - A function that handles the scholarship probability simulation.
 * - ScholarshipWinProbabilityInput - The input type for the function.
 * - ScholarshipWinProbabilityOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input remains largely the same
const ScholarshipWinProbabilityInputSchema = z.object({
  studentProfile: z
    .string()
    .describe('A summary of the student profile, including grade, GPA, interests, demographics, and extracurricular activities.'),
  scholarshipTitle: z.string().describe("The title of the scholarship."),
  scholarshipDescription: z.string().describe("The detailed description of the scholarship opportunity."),
  scholarshipEligibility: z.string().describe("The specific eligibility criteria for the scholarship, as a string."),
  scholarshipAmount: z.number().describe("The scholarship award amount in local currency (assume INR)."),
});
export type ScholarshipWinProbabilityInput = z.infer<typeof ScholarshipWinProbabilityInputSchema>;

// Output schema is completely new
const ScholarshipWinProbabilityOutputSchema = z.object({
  winProbability: z
    .number()
    .describe('The AI-predicted win probability as a percentage (0-100). This is the result of a Monte Carlo simulation based on estimated applicant pool and selectivity.'),
  confidenceBand: z
    .string()
    .describe('A realistic confidence interval for the win probability (e.g., "5-15%").'),
  effortToRewardRatio: z
    .enum(['High ROI', 'Medium ROI', 'Low ROI'])
    .describe('The strategic value of applying, categorized as High, Medium, or Low Return on Investment.'),
  expectedFinancialValue: z
    .number()
    .describe('The expected financial value of applying, calculated as (Win Probability * Scholarship Amount).'),
  insights: z.string().describe('A concise, bulleted list explaining the key factors influencing the probability score, including profile alignment and competition level.'),
});
export type ScholarshipWinProbabilityOutput = z.infer<typeof ScholarshipWinProbabilityOutputSchema>;

export async function scholarshipWinProbability(input: ScholarshipWinProbabilityInput): Promise<ScholarshipWinProbabilityOutput> {
  return scholarshipWinProbabilityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scholarshipWinProbabilityPrompt',
  input: {schema: ScholarshipWinProbabilityInputSchema},
  output: {schema: ScholarshipWinProbabilityOutputSchema},
  prompt: `You are an expert AI assistant specialized in strategic scholarship application, functioning as a Scholarship Win Probability Engine.

You will receive a student profile and details for a specific scholarship. Your task is to perform a simulated analysis to determine the student's chances of winning and the strategic value of applying.

**Student Profile:**
{{{studentProfile}}}

**Scholarship Details:**
- **Title:** {{{scholarshipTitle}}}
- **Description:** {{{scholarshipDescription}}}
- **Eligibility Criteria:** {{{scholarshipEligibility}}}
- **Amount (INR):** {{{scholarshipAmount}}}

**Your Task (Perform a Monte Carlo-style simulation analysis):**

1.  **Estimate Applicant Pool & Selectivity:** Based on the scholarship's title, description, and eligibility, estimate the size and competitiveness of the applicant pool.
2.  **Calculate Win Probability:** Based on the student's profile strength against the estimated competition, calculate a **Win Probability** as a percentage (0-100).
3.  **Determine Confidence Band:** Provide a realistic confidence interval for the win probability (e.g., "5-15%").
4.  **Assess ROI:** Categorize the application's **Effort-to-Reward Ratio** as 'High ROI', 'Medium ROI', or 'Low ROI'. High ROI means a good chance for a high reward with reasonable effort. Low ROI means low chance for a small reward, or extremely high effort.
5.  **Calculate Expected Value:** Compute the **Expected Financial Value** in INR by multiplying the win probability (as a decimal) by the scholarship amount.
6.  **Provide Strategic Insights:** Generate a concise, bulleted list explaining the factors that led to your simulation result. Mention specific profile strengths/weaknesses and competition factors.

Your output must be structured precisely according to the output schema.
`,
});

const scholarshipWinProbabilityFlow = ai.defineFlow(
  {
    name: 'scholarshipWinProbabilityFlow',
    inputSchema: ScholarshipWinProbabilityInputSchema,
    outputSchema: ScholarshipWinProbabilityOutputSchema,
  },
  async input => {
    // In a real scenario, this would be a complex model. Here we mock it.
    const {output} = await prompt(input);
    return output!;
  }
);

// Keep original export for compatibility until all components are updated
export const scholarshipMatcher = scholarshipWinProbability;
export type ScholarshipMatcherInput = ScholarshipWinProbabilityInput;
export type ScholarshipMatcherOutput = ScholarshipWinProbabilityOutput;
