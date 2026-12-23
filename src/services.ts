import { z } from 'zod';

const text = z.string().min(1);
export const regionSchema = z.object({
  id: text, number: z.number().int().positive(), text, subject: text, topic: text,
  rotation: z.number().int().min(0).max(270).multipleOf(90).optional(),
  bbox: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1), z.number().positive().max(1), z.number().positive().max(1)])
    .refine(([x, y, w, h]) => x + w <= 1 && y + h <= 1),
  sharedRegionIds: z.array(text), readable: z.boolean(),
});
export const pageSchema = z.object({ id: text, regions: z.array(regionSchema).max(25), shared: z.record(text, text) })
  .refine(page => new Set(page.regions.map(region => region.id)).size === page.regions.length &&
    page.regions.every(region => region.sharedRegionIds.every(id => Object.hasOwn(page.shared, id))));
export const observationSchema = z.object({
  evidence: z.array(text), hypothesis: text.nullable(), alternatives: z.array(text), check: text,
});
export const solutionSchema = z.object({
  answer: text, explanation: text, alternative: text, prerequisite: text,
  verification: z.enum(['confirmed', 'uncertain']),
});
export const coachSchema = z.object({
  opening: text, activity: text, fallback: text,
  check: z.object({ prompt: text, choices: z.tuple([text, text]), correct: z.union([z.literal(0), z.literal(1)]), reason: text }),
});
export const resultSchema = solutionSchema.extend({
  ...coachSchema.shape, observation: observationSchema.optional(),
});
export type Region = z.infer<typeof regionSchema>;
export type Page = z.infer<typeof pageSchema>;
export type Result = z.infer<typeof resultSchema>;
export const statuses = ['Yanlış yaptı', 'Boş bıraktı', 'Çözümü anlamadı'] as const;
export type Attempt = { status: typeof statuses[number]; response?: string; note?: string; photo?: string };
export type RecordItem = { key: string; region: Region; attempt: Attempt; result: Result };
export type Example = 'multi' | 'single' | 'blur' | 'shared' | 'subjects';
export interface AnalysisService {
  detect(input: { example?: Example; photo?: string }): Promise<Page>;
  solve(input: { page: Page; region: Region; attempt: Attempt; grade: number; photo?: string }): Promise<Result>;
}
let nextResultId = 0;

export async function solveSelected(service: AnalysisService, page: Page, selected: string[], attempts: Record<string, Attempt>, grade: number, photo?: string) {
  const regions = page.regions.filter(region => selected.includes(region.id) && region.readable);
  const results: PromiseSettledResult<RecordItem>[] = [];
  // Limit simultaneous full-resolution image decodes and provider requests.
  for (let i = 0; i < regions.length; i += 2) {
    results.push(...await Promise.allSettled(regions.slice(i, i + 2).map(async region => {
    const attempt = attempts[region.id];
    if (!attempt) throw new Error('Soru durumu eksik.');
    return {
      key: String(++nextResultId),
      region, attempt, result: await service.solve({ page, region, attempt, grade, photo }),
    };
    })));
  }
  return results;
}
