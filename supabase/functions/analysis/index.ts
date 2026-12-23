import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import { analysisRequest } from '../../../src/contracts.ts';
import { AnswerVerificationError, ProviderError, createProvider, providerConfig } from '../../../server/providers.ts';

const maxBytes = 12_500_000;
const reply = (status: number, body: unknown = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return reply(405);
  const token = /^Bearer (\S+)$/.exec(request.headers.get('Authorization') ?? '')?.[1];
  if (!token) return reply(401);
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY');
  const config = providerConfig.safeParse({
    provider: 'gemini',
    model: Deno.env.get('AI_MODEL') || 'gemini-3.6-flash',
    apiKey: Deno.env.get('GEMINI_API_KEY'),
  });
  if (!config.success || !url || !key) return reply(503);
  if (Number(request.headers.get('content-length')) > maxBytes) return reply(413);
  let action = 'unknown';
  try {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: 'Bearer ' + token } },
    });
    const { data: { user }, error } = await client.auth.getUser(token);
    if (error || !user || (!user.is_anonymous && !user.email_confirmed_at)) return reply(401);
    const { data: profile } = await client.from('profiles').select('grade').eq('owner_id', user.id).maybeSingle();
    if (!profile && !user.is_anonymous) return reply(403);

    if (!request.body) return reply(400);
    const decoder = new TextDecoder();
    let size = 0;
    let body = '';
    for await (const chunk of request.body) {
      size += chunk.byteLength;
      if (size > maxBytes) return reply(413);
      body += decoder.decode(chunk, { stream: true });
    }
    let value: unknown;
    try { value = JSON.parse(body + decoder.decode()); } catch { return reply(400); }
    const parsed = analysisRequest.safeParse(value);
    if (!parsed.success) return reply(422);
    const input = parsed.data;
    action = input.action;
    const provider = createProvider(config.data);
    if (input.action === 'detect') return reply(200, await provider.detect(input.image));
    if (profile && input.grade !== profile.grade) return reply(409);
    return reply(200, await provider.solve(input));
  } catch (error) {
    if (error instanceof AnswerVerificationError) return reply(422, { error: 'answer_unverified' });
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    console.error('analysis_failed', {
      action,
      providerStatus: error instanceof ProviderError ? error.status : undefined,
      errorName: error instanceof Error ? error.name : 'UnknownError',
    });
    if (error instanceof ProviderError && error.status === 503) return reply(503, { error: 'ai_busy' });
    if (error instanceof ProviderError && error.status === 429) return reply(429, { error: 'ai_quota' });
    return reply(timedOut ? 504 : 502, { error: timedOut ? 'ai_timeout' : 'ai_unavailable' });
  }
});
