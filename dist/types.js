import { z } from 'zod';
// Schema for structured card output from agents
export const FlashCardSchema = z.object({
    text: z.string(),
    extra: z.string().optional(),
    tags: z.array(z.string()).default([]),
});
export const CardBatchSchema = z.object({
    cards: z.array(FlashCardSchema),
});
