import { z } from 'zod';

export const assistantInput = z.strictObject({
    text: z.string().trim().min(1).max(1000),
    mode: z.enum(['order', 'return', 'both']).default('order'),
});

export type AssistantMode = z.infer<typeof assistantInput>['mode'];
