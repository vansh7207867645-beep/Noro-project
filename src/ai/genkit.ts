import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// In a server-side environment (like a Cloud Function or Next.js API route),
// you would initialize Genkit with your API key from environment variables.
// The frontend will call flows, which in turn run on the server with this configuration.

// The `ai` object is what you'll use to define and run Genkit flows.
// We export it for use in other files.
export const ai = genkit({
  plugins: [
    googleAI({
      // The API key is automatically picked up from the GOOGLE_GENAI_API_KEY
      // environment variable.
    }),
  ],
});
