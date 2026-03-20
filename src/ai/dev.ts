'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/scholarship-matcher.ts';
import '@/ai/flows/acceptance-probability-simulator.ts';
import '@/ai/flows/ec-booster.ts';
import '@/ai/flows/essay-feedback.ts';
import '@/ai/flows/narrative-cohesion.ts';
import '@/ai/flows/noro-gain-estimator.ts';
