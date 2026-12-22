import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, type ReactNode } from 'react';
import { Scenarios } from './Scenarios';
import { Art } from './art';
import * as SplashScreen from 'expo-splash-screen';
import { TextInput, Pressable, Text, View, Keyboard } from 'react-native';
import { Brand, Button, Copy, Screen, Title, s, c } from './ui';
import { createLiveService } from './live';
import { encodePhoto } from './photo';
import { Session } from './state';
import { demoService } from './demo';
import { EMAIL_LOGIN_ENABLED } from './features';
import { createHybridService } from './hybrid';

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
  ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;
const live = client && endpoint ? createLiveService(endpoint, async () => {
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? '';
}, encodePhoto, key) : null;
const hybrid = live ? createHybridService(live, demoService) : demoService;

export function Account({ children }: { children: ReactNode }) {
  const [examples, setExamples] = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [owner, setOwner] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [authReady, setAuthReady] = useState(mode === 'demo' || !client || !live);
  const [authProblem, setAuthProblem] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const [resendWait, setResendWait] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!resendWait) return;
    const timer = setTimeout(() => setResendWait(current => Math.max(0, current - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendWait]);
  useEffect(() => {
    if (!client || mode === 'demo' || EMAIL_LOGIN_ENABLED) return;
    let active = true;
    const subscription = client.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      const accepted = !!user && (!!user.is_anonymous || !!user.email_confirmed_at);
      if (event === 'INITIAL_SESSION' && !accepted) return;
      setOwner(accepted && user ? user.id : '');
      setAnonymous(accepted && !!user?.is_anonymous);
      setAuthProblem('');
      setAuthReady(true);
    });
    void (async () => {
      try {
        const { data: { session } } = await client.auth.getSession();
        let user = session?.user;
        if (!user || (!user.is_anonymous && !user.email_confirmed_at)) {
          const { data, error } = await client.auth.signInAnonymously();
          if (error || !data.user || !data.session) throw error ?? new Error('Guest session unavailable');
          user = data.user;
        }
        if (!active) return;
        const accepted = !!user && (!!user.is_anonymous || !!user.email_confirmed_at);
        setOwner(accepted && user ? user.id : '');
        setAnonymous(accepted && !!user?.is_anonymous);
        setAuthProblem('');
      } catch {
        if (active) setAuthProblem('Geçici oturum açılamadı. Bağlantıyı kontrol edin; Supabase’de Anonymous Sign-ins kapalıysa açın.');
      } finally {
        if (active) setAuthReady(true);
      }
    })();
    return () => { active = false; subscription.data.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    const subscription = client?.auth.onAuthStateChange((event, session) => {
      if (EMAIL_LOGIN_ENABLED) {
        const user = session?.user;
        setOwner(user?.email_confirmed_at && !user.is_anonymous ? user.id : '');
        setAuthReady(true);
      }
      if (event === 'SIGNED_OUT') { setEmail(''); setCode(''); setSentEmail(''); setResendWait(0); setMessage(''); }
    });
    return () => subscription?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (authReady && !owner && mode !== 'demo') void SplashScreen.hideAsync();
  }, [authReady, owner]);
  if (mode === 'demo') return <Session service={demoService}>{children}</Session>;
  if (client && live && owner) return <Session key={owner} service={EMAIL_LOGIN_ENABLED ? live : hybrid} account={{ owner, client, anonymous }}>{children}</Session>;
  if (!authReady) return <Screen modeBadge={false}><Title>Askora hazırlanıyor</Title><Copy>Güvenli veli oturumu açılıyor…</Copy></Screen>;
  if (!EMAIL_LOGIN_ENABLED && client && live) {
    return <Screen modeBadge={false}><Title>Canlı analiz açılamadı</Title>
      <Copy>{authProblem || 'Supabase oturumu başlatılamadı. Bağlantıyı kontrol edip uygulamayı yeniden açın.'}</Copy>
      <Button primary label="Tekrar dene" onPress={() => void retryAnonymousSession()} />
    </Screen>;
  }
  if (!client || !live) return <Screen><Title>Canlı bağlantı eksik</Title>
    <Copy>Supabase adresini, yayımlanabilir anahtarı ve analiz sunucusunu kontrol edin.</Copy></Screen>;
  async function sendCode() {
    const address = sentEmail || email.trim();
    if (!client || busy || !address) return;
    setBusy(true);
    setMessage('');
    try {
      const { error } = await client.auth.signInWithOtp({
        email: address.toLowerCase(),
      });
      if (error) throw error;
      setSentEmail(address.toLowerCase());
      setResendWait(60);
      setCode('');
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      setMessage(/email address not authorized/i.test(detail)
        ? 'Bu e-posta adresine kod göndermek için Supabase projesinde özel SMTP ayarı gerekiyor.'
        : 'Kod gönderilemedi. E-posta adresini ve bağlantıyı kontrol edip yeniden deneyin.');
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (!client || busy || code.trim().length !== 6) return;
    setBusy(true);
    setMessage('');
    try {
      const { data, error } = await client.auth.verifyOtp({
        email: sentEmail,
        token: code.trim(),
        type: 'email',
      });
      if (error) throw error;
      if (!data.session?.user.email_confirmed_at || data.session.user.is_anonymous) {
        setMessage('Veli oturumu açılamadı. Yeni kod isteyin.');
        return;
      }
      setCode('');
    } catch {
      setMessage('Kod geçersiz veya süresi dolmuş. Yeni kod isteyin.');
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    if (busy || resendWait > 0) return;
    await sendCode();
  }
  async function retryAnonymousSession() {
    if (!client) return;
    setAuthReady(false);
    setAuthProblem('');
    try {
      const { data, error } = await client.auth.signInAnonymously();
      if (error || !data.user || !data.session) throw error ?? new Error('Guest session unavailable');
      setOwner(data.user.id);
      setAnonymous(true);
    } catch {
      setAuthProblem('Geçici oturum açılamadı. Bağlantıyı kontrol edin; Supabase’de Anonymous Sign-ins kapalıysa açın.');
    } finally {
      setAuthReady(true);
    }
  }
  return <Screen modeBadge={false}>
    <Brand />
    {!sentEmail && !focusEmail && <Pressable accessibilityRole="button" accessibilityLabel="Örnek Kullanım Senaryoları" disabled={busy}
      onPress={() => { Keyboard.dismiss(); setFocusEmail(false); setExamples(true); }}
      style={({pressed}) => ({backgroundColor:c.surface,borderRadius:22,overflow:'hidden',opacity:pressed?0.8:1})}>
      <Art name="family" style={{ width:'100%',height:148 }} />
      <View style={{padding:16,gap:6}}>
        <Text style={{color:c.primary,fontSize:13,fontWeight:'700'}}>6. SINIF  ·  4 ÖRNEK  ·  GİRİŞ GEREKMEZ</Text>
        <Text style={{color:c.text,fontWeight:'800',fontSize:21}}>Örnek Kullanım Senaryoları</Text>
        <Copy>Çocuğun cevabından yola çıkarak nasıl yardımcı olabileceğini gör.</Copy>
        <Text style={{color:c.primary,fontSize:16,fontWeight:'700'}}>Örnekleri keşfet  →</Text>
      </View>
    </Pressable>}
    {examples && <Scenarios close={() => setExamples(false)} login={() => {
      setExamples(false); setMessage(''); setFocusEmail(true);
    }} />}
    <Title>{sentEmail ? 'E-postanı kontrol et' : 'Veli girişi'}</Title>
    <Copy>{sentEmail
      ? `${sentEmail} adresine gelen son 6 haneli kodu gir.`
      : 'Giriş yapmak veya veli hesabı oluşturmak için e-posta adresini doğrula.'}</Copy>
    {sentEmail ? <>
      <TextInput style={s.field} value={code} onChangeText={value => setCode(value.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6}
        returnKeyType="done" onSubmitEditing={() => void verifyCode()} placeholder="6 haneli kod" accessibilityLabel="6 haneli doğrulama kodu" />
      {!!message && <Copy>{message}</Copy>}
      <Button primary label={busy ? 'Giriş yapılıyor…' : 'Giriş yap'} disabled={busy || !/^\d{6}$/.test(code)} onPress={() => void verifyCode()} />
      <Button label={resendWait ? `Yeniden göndermek için ${resendWait} sn bekle` : 'Tekrar gönder'} disabled={busy || resendWait > 0} onPress={() => void resendCode()} />
      <Button label="E-postayı değiştir" disabled={busy} onPress={() => { setSentEmail(''); setCode(''); setResendWait(0); setMessage(''); }} />
    </> : <>
      <TextInput key={focusEmail ? "upload" : "login"} autoFocus={focusEmail} style={s.field} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
        autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={() => void sendCode()}
        placeholder="veli@ornek.com" accessibilityLabel="Veli e-posta adresi" />
      {!!message && <Copy>{message}</Copy>}
      <Button primary label={busy ? 'Kod gönderiliyor…' : 'Kod gönder'} disabled={busy || !email.trim()} onPress={() => void sendCode()} />
      {focusEmail && <Button label="Örnek Kullanım Senaryoları" disabled={busy} onPress={() => {
        Keyboard.dismiss(); setFocusEmail(false); setExamples(true);
      }} />}
    </>}
  </Screen>;
}
