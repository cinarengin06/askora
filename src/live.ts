import { pageSchema, resultSchema, type AnalysisService, type Region } from './services';
import { type AnalysisRequest } from './contracts';

export function createLiveService(endpoint: string, accessToken: () => Promise<string>,
  encode: (uri: string, region?: Region) => Promise<string>, publishableKey?: string): AnalysisService {
  async function request(input: AnalysisRequest): Promise<unknown> {
    const token = await accessToken();
    if (!endpoint || !token) throw new Error('Canlı analiz için sunucu ve veli oturumu gerekli.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 85000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token,
        ...(publishableKey ? { apikey: publishableKey } : {}) },
        body: JSON.stringify(input), signal: controller.signal,
      });
      if (!response.ok) throw new Error('Analiz tamamlanamadı. Yeniden deneyin.');
      return await response.json();
    } finally { clearTimeout(timer); }
  }
  return {
    async detect({ photo }) {
      if (!photo) throw new Error('Bir fotoğraf seçin.');
      const page = pageSchema.parse(await request({ action: 'detect', image: await encode(photo) }));
      // Never use model-generated keys as properties on an attempts object.
      return { ...page, id: 'live-' + page.id, regions: page.regions.map((region, index) => ({ ...region, id: 'q' + index })) };
    },
    async solve({ page, region, grade, attempt, photo }) {
      if (!photo || !region.readable) throw new Error('Sorunun tamamını çekin.');
      const { photo: work, ...report } = attempt;
      return resultSchema.parse(await request({
        action: 'solve', region, grade, image: await encode(photo, region),
        shared: region.sharedRegionIds.map(id => page.shared[id]),
        attempt: { ...report, image: work ? await encode(work) : undefined },
      }));
    },
  };
}
