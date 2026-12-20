import { RegionEditor } from '../src/RegionEditor';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image } from 'react-native';
import { Button, Card, Copy, Screen, Title } from '../src/ui';
import { useAskora } from '../src/state';

export default function Selection() {
  const router = useRouter();
  const state = useAskora();
  const [zoom, setZoom] = useState(false);
  const page = state.page;
  if (!page) return <Screen><Button label="Ana ekran" onPress={() => router.replace('/home')} /></Screen>;
  const readable = page.regions.filter(q => q.readable);
  return <Screen footer={readable.length > 0 && <Button primary label={state.selected.length ? state.selected.length + ' soruyla devam et' : 'Bir soru seçin'}
    disabled={!state.selected.length} onPress={() => router.push('/attempt')} />}>
    <Title>{page.regions.length === 1 ? 'Soru önizleme' : 'Hangi sorular?'}</Title>
    {state.photo && state.account && <RegionEditor uri={state.photo} regions={readable} save={updated => {
      state.setPage({ ...page, regions: page.regions.map(region => region.id === updated.id ? updated : region) });
      state.setResults(items => items.filter(item => item.region.id !== updated.id));
    }} />}
    {state.photo && !state.account && <>
      <Image accessibilityLabel="Seçtiğiniz fotoğraf" source={{ uri: state.photo }} resizeMode={zoom ? 'cover' : 'contain'} style={{ width: '100%', height: zoom ? 390 : 220, borderRadius: 16 }} />
      <Button label={zoom ? 'Fotoğrafı uzaklaştır' : 'Fotoğrafı yakınlaştır'} onPress={() => setZoom(!zoom)} />
      {!state.account && <Copy>Fotoğraf cihazda kalır. Aşağıdaki sorular sabit demo örnekleridir.</Copy>}
    </>}
    {Object.entries(page.shared).map(([id, paragraph]) => <Card key={id}><Copy>Ortak metin · {paragraph}</Copy></Card>)}
    {readable.length > 1 && <Button label={state.selected.length === readable.length ? 'Seçimi temizle' : 'Tümünü seç'}
      onPress={() => state.setSelected(state.selected.length === readable.length ? [] : readable.map(q => q.id))} />}
    {readable.map(q => <Button key={q.id} label={q.number + '.  ' + q.text} selected={state.selected.includes(q.id)}
      onPress={() => state.setSelected(previous => previous.includes(q.id) ? previous.filter(id => id !== q.id) : [...previous, q.id])} />)}
    {(!readable.length || readable.length < page.regions.length) && <Card warm><Copy>Soru okunamıyor. Biraz daha uzaktan yeniden çekin.</Copy></Card>}
    <Button label={state.account ? 'Yeni fotoğraf seç' : 'Başka fotoğraf veya örnek seç'} onPress={() => router.navigate('/home')} />
  </Screen>;
}
