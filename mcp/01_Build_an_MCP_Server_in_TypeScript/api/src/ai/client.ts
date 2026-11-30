import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.ts';

const MODEL_TIMEOUT_MS = 30_000;

export const aiClient = new Anthropic({
    apiKey: config.ANTHROPIC_API_KEY,
    baseURL: 'https://api.anthropic.com',
    timeout: MODEL_TIMEOUT_MS,
    maxRetries: 0,
    logLevel: 'off',
});

export const model = config.LLM_MODEL;
