import { z } from 'zod';
import { regionSchema, statuses } from './services.ts';

const jpeg = z.string().max(6_000_000).regex(/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/);
export const analysisRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('detect'), image: jpeg }).strict(),
  z.object({
    action: z.literal('solve'),
    region: regionSchema.refine(region => region.readable),
    shared: z.array(z.string().max(12000)).max(12),
    grade: z.number().int().min(4).max(8),
    image: jpeg,
    attempt: z.object({
      status: z.enum(statuses), response: z.string().max(500).optional(),
      note: z.string().max(1000).optional(), image: jpeg.optional(),
    }).strict(),
  }).strict(),
]);
export type AnalysisRequest = z.infer<typeof analysisRequest>;
