import { pageSchema, resultSchema, type AnalysisService, type Region } from './services';
import { type AnalysisRequest } from './contracts';

function isNetworkFailure(error: unknown) {
  return error instanceof TypeError && /network request failed|failed to fetch/i.test(error.message);
}

export function createLiveService(endpoint: string, accessToken: () => Promise<string>,
  encode: (uri: string, region?: Region, preview?: boolean) => Promise<string>, publishableKey?: string): AnalysisService {
  async function request(input: AnalysisRequest, controller = new AbortController()): Promise<unknown> {
    const token = await accessToken();
    if (!endpoint || !token) throw new Error('Canlı analiz için sunucu ve veli oturumu gerekli.');
    if (controller.signal.aborted) throw new Error('Analiz süresi doldu.');
    const timer = setTimeout(() => controller.abort(), 85000);
    try {
      const bodyText = JSON.stringify(input);
      const send = () => fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token,
        ...(publishableKey ? { apikey: publishableKey } : {}) },
        body: bodyText, signal: controller.signal,
      });
      const response = await send().catch(async error => {
        // Retry only a lost transport, never a provider or validation response.
        if (controller.signal.aborted || !isNetworkFailure(error)) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (controller.signal.aborted) throw error;
        return send();
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({})) as { error?: string };
        const messages: Record<string, string> = {
          ai_busy: 'Analiz servisi şu an yoğun. Biraz bekleyip tekrar deneyin.',
          ai_quota: 'Gemini kullanım sınırına ulaşıldı. Lütfen daha sonra tekrar deneyin.',
          answer_unverified: 'Çözüm ile bağımsız kontrol uyuşmadı. Sorunun tamamı net görünecek şekilde fotoğrafı yeniden çekip deneyin.',
          ai_timeout: 'Analiz zaman aşımına uğradı. Bağlantıyı kontrol edip yeniden deneyin.',
          ai_unavailable: 'Gemini analiz servisine şu an ulaşılamıyor. Biraz sonra yeniden deneyin.',
        };
        const message = body.error ? messages[body.error] : undefined;
        if (message) throw new Error(message);
        if (response.status === 401 || response.status === 403) throw new Error('Canlı analiz oturumu geçersiz. Uygulamayı kapatıp yeniden açın.');
        if (response.status === 413) throw new Error('Fotoğraf çok büyük. Daha küçük veya daha net bir fotoğraf seçin.');
        if (response.status === 422) throw new Error('Soru veya fotoğraf verisi okunamadı. Fotoğrafı yeniden seçip deneyin.');
        if (response.status === 409) throw new Error('Veli hesabındaki sınıf bilgisi değişmiş. Uygulamayı yeniden açın.');
        if (response.status === 504) throw new Error('Analiz zaman aşımına uğradı. Bağlantıyı kontrol edip yeniden deneyin.');
        throw new Error('Analiz servisi yanıt veremedi. Biraz sonra yeniden deneyin.');
      }
      return await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw new Error('Analiz zaman aşımına uğradı. Bağlantıyı kontrol edip yeniden deneyin.');
      if (isNetworkFailure(error)) {
        throw new Error('Analiz servisine bağlanamadık. Bağlantınızı kontrol edip tekrar deneyin.');
      }
      throw error;
    } finally { clearTimeout(timer); }
  }
  return {
    async detect({ photo }) {
      if (!photo) throw new Error('Bir fotoğraf seçin.');
      const controller = new AbortController();
      let stage = 'Fotoğraf hazırlanamadı. Soruyu kırpıp yeniden seçin.';
      const detect = async () => {
        const image = await encode(photo, undefined, true);
        if (controller.signal.aborted) throw new Error(stage);
        stage = 'Soru algılama süresi doldu. Lütfen tekrar deneyin.';
        return pageSchema.parse(await request({ action: 'detect', image }, controller));
      };
      // Include image preparation and session refresh in the upload deadline.
      let timer: ReturnType<typeof setTimeout> | undefined;
      const deadline = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(stage));
          controller.abort();
        }, 55000);
      });
      const page = await Promise.race([detect(), deadline]).finally(() => clearTimeout(timer));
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
