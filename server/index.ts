import { createClient } from '@supabase/supabase-js';
import { analysisServer } from './http';
import { createProvider, providerConfig } from './providers';

const env = process.env;
const config = providerConfig.safeParse({
  provider: env.AI_PROVIDER, model: env.AI_MODEL,
  apiKey: env.AI_PROVIDER === 'gemini' ? env.GEMINI_API_KEY : env.OPENAI_API_KEY,
});
const url = env.EXPO_PUBLIC_SUPABASE_URL;
const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!config.success || !url || !key) throw new Error('Supabase ve model yapılandırmasını tamamlayın.');

const server = analysisServer(async token => {
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: 'Bearer ' + token } },
  });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user?.email_confirmed_at || user.is_anonymous) return null;
  const { data } = await client.from('profiles').select('grade').eq('owner_id', user.id).single();
  return data?.grade ?? null;
}, createProvider(config.data));
server.listen(8787, '127.0.0.1');
