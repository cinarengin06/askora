import { Stack, useRouter } from 'expo-router';
import { AnalysisLoader } from '../src/AnalysisLoader';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Art } from '../src/art';
import { pickPhoto, removePhoto } from '../src/photo';
import { type Example } from '../src/services';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title, c } from '../src/ui';

const examples: [Example, string][] = [['single','Tek soru'], ['blur','Okunaksız fotoğraf'], ['shared','Ortak paragraf'], ['subjects','Beş ders']];
export default function Home() {
  const router = useRouter();
  const state = useAskora();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [detecting, setDetecting] = useState(false);
  async function begin(example: Example, source?: 'camera' | 'gallery') {
    if (busy) return;
    setBusy(true); setError('');
    let photo: string | undefined;
    try {
      photo = source ? await pickPhoto(source === 'camera') : undefined;
      if (source && !photo) return;
      setDetecting(true);
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      const page = await state.service.detect({ photo, example });
      state.start(page, photo);
      router.push('/selection');
    } catch (error) {
      removePhoto(photo);
      setError(error instanceof Error ? error.message : 'Fotoğraf işlenemedi. Görüntüyü ve bağlantıyı kontrol edin.');
    }
    finally { setDetecting(false); setBusy(false); }
  }
  if (detecting) return <>
    <Stack.Screen options={{ gestureEnabled: false }} />
    <AnalysisLoader detecting />
  </>;
  return <Screen nav>
    <Stack.Screen options={{ gestureEnabled: !busy }} />
    <Text style={{ color: c.secondaryText, fontSize: 15 }}>{state.alias.trim() || 'Çocuğum'} · {state.grade}. sınıf</Text>
    <Title>Nerede takıldı?</Title>
    {state.account && <Copy>Ad ve okul bilgilerini kırpın. Soru fotoğrafı, seçili yanıt ve işlem bilgileri analiz için yapay zekâ sağlayıcısına gönderilir.</Copy>}
    <View style={{ backgroundColor: c.surface, borderRadius: 22, padding: 9, gap: 8 }}>
      <View style={{ margin: 8, borderRadius: 13, borderWidth: 2, borderColor: c.primary, overflow: 'hidden' }}>
        <Art name="notebook" style={{ width: '100%', height: 160 }} />
      </View>
      <Button primary icon="camera" label="Soru çek" disabled={busy} onPress={() => void begin('multi', 'camera')} />
    </View>
    <Button icon="image" label="Galeriden seç" disabled={busy} onPress={() => void begin('multi', 'gallery')} />
    {error ? <Card warm><Text accessibilityLiveRegion="polite" style={{ color: c.text }}>{error}</Text></Card> : null}
    {busy && <Copy>Fotoğraf hazırlanıyor…</Copy>}
    <Button label="Örnek analizi gör · Demo" icon="file-text" disabled={busy} onPress={() => void begin('multi')} />
    <Heading>Son çalışmalar</Heading>
    {state.history.length ? <Button label={state.history[0].region.topic + '  ›'} onPress={() => router.push('/history')} />
      : <Copy>İlk soruyla başlayın. Çalıştığınız konular burada birikecek.</Copy>}
    {!state.account && <>
      <Button label="Örnek haftayı incele · Demo" onPress={() => router.push('/progress')} />
      <Heading>Diğer demo örnekleri</Heading>
      {examples.map(([id, label]) => <Button key={id} label={label} disabled={busy} onPress={() => void begin(id)} />)}
    </>}
  </Screen>;
}
