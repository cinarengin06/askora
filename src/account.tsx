import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { useEffect, useState, type ReactNode } from 'react';
import { TextInput } from 'react-native';
import { Button, Copy, Screen, Title, s } from './ui';
import { createLiveService } from './live';
import { encodePhoto } from './photo';
import { Session } from './state';
import { demoService } from './demo';

const mode = process.env.EXPO_PUBLIC_ASKORA_MODE ?? 'live';
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const endpoint = process.env.EXPO_PUBLIC_ANALYSIS_URL || (url ? url.replace(/\/$/, '') + '/functions/v1/analysis' : undefined);
function validUrl(value?: string): value is string {
  if (!value) return false;
  try {
    const target = new URL(value);
    return target.protocol === 'https:' || (target.protocol === 'http:' && ['localhost','127.0.0.1','10.0.2.2'].includes(target.hostname));
  } catch { return false; }
}
const client = mode === 'live' && validUrl(url) && key && validUrl(endpoint)
  ? createClient(url, key, { auth: { persistSession: false, detectSessionInUrl: false } }) : null;
const live = client && endpoint ? createLiveService(endpoint, async () => {
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? '';
}, encodePhoto, key) : null;

export function Account({ children }: { children: ReactNode }) {
  const [owner, setOwner] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const subscription = client?.auth.onAuthStateChange((event, session) => {
      setOwner(session?.user.email_confirmed_at ? session.user.id : '');
      if (event === 'SIGNED_OUT') { setEmail(''); setMessage(''); }
    });
    return () => subscription?.data.subscription.unsubscribe();
  }, []);
  if (mode === 'demo') return <Session service={demoService}>{children}</Session>;
  if (!client || !live) return <Screen><Title>Canlı bağlantı eksik</Title>
    <Copy>Supabase adresini, yayımlanabilir anahtarı ve analiz sunucusunu kontrol edin.</Copy></Screen>;
  if (owner) return <Session key={owner} service={live} account={{ owner, client }}>{children}</Session>;
  async function submit(register: boolean) {
    if (!client || busy) return;
    setBusy(true);
    try {
      const credentials = { email: email.trim(), password };
      const { error } = register ? await client.auth.signUp(credentials) : await client.auth.signInWithPassword(credentials);
      if (error) throw error;
      setMessage(register ? 'E-postanızdaki doğrulama bağlantısını açıp giriş yapın.' : '');
      setPassword('');
    } catch { setMessage('İşlem tamamlanamadı. E-posta adresini, parolayı ve bağlantıyı kontrol edin.'); }
    finally { setBusy(false); }
  }
  return <Screen><Title>Veli girişi</Title>
    <Copy>Yalnızca veliler hesap açabilir. E-posta adresiniz ve profiliniz Supabase’de saklanır. Çalışmalar bu oturumda görünür.</Copy>
    <TextInput style={s.field} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="Veli e-postası" accessibilityLabel="Veli e-postası" />
    <TextInput style={s.field} value={password} onChangeText={setPassword} secureTextEntry placeholder="Parola" accessibilityLabel="Parola" />
    {!!message && <Copy>{message}</Copy>}
    <Button primary label="Giriş yap" disabled={busy || !email || !password} onPress={() => void submit(false)} />
    <Button label="Veli hesabı oluştur" disabled={busy || !email || !password} onPress={() => void submit(true)} />
  </Screen>;
}
