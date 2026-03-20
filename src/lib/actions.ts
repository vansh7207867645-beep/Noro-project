
"use server";

import { scholarshipMatcher, ScholarshipMatcherInput, ScholarshipMatcherOutput } from "@/ai/flows/scholarship-matcher";
import { acceptanceProbabilitySimulator, AcceptanceProbabilitySimulatorInput, AcceptanceProbabilitySimulatorOutput } from "@/ai/flows/acceptance-probability-simulator";

// This file is currently not used, as components are calling the flows directly.
// In a production app, it's good practice to centralize server actions here.

export async function getScholarshipFit(input: ScholarshipMatcherInput): Promise<{ success: boolean; data?: ScholarshipMatcherOutput; error?: string }> {
  try {
    if (!input.scholarshipDetails || !input.studentProfile) {
        return { success: false, error: "Invalid input provided." };
    }
    const result = await scholarshipMatcher(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in getScholarshipFit:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { success: false, error: `Failed to get scholarship fit analysis: ${errorMessage}` };
  }
}

export async function getAcceptanceProbability(input: AcceptanceProbabilitySimulatorInput): Promise<{ success: boolean; data?: AcceptanceProbabilitySimulatorOutput; error?: string }> {
  try {
     const validatedInput = {
      ...input,
      gpa: Number(input.gpa) || 0,
      testScores: Number(input.testScores) || 0,
    };

    if (isNaN(validatedInput.gpa) || isNaN(validatedInput.testScores)) {
       return { success: false, error: "Invalid GPA or test score provided." };
    }

    const result = await acceptanceProbabilitySimulator(validatedInput);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in getAcceptanceProbability:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return { success: false, error: `Failed to get acceptance probability: ${errorMessage}` };
  }
}
