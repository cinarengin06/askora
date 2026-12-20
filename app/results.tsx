import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Art } from '../src/art';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title, s } from '../src/ui';

const tabs = ['Çözüm', 'Öğrenme Analizi', 'Veli Rehberi'];
export default function Results() {
  const { record } = useLocalSearchParams<{ record?: string }>();
  const router = useRouter();
  const state = useAskora();
  const items = record ? state.history.filter(item => item.key === record) : state.results;
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState(0);
  const item = items[index];
  if (!item) return <Screen><Copy>Henüz hazır bir sonuç yok.</Copy><Button label="Ana ekran" onPress={() => router.navigate('/home')} /></Screen>;
  const { result, region, attempt } = item;
  return <Screen nav footer={<Button primary label={['Öğrenme analizini gör', 'Nasıl yardımcı olurum?', 'Birlikte deneyin'][tab]}
    onPress={() => tab < 2 ? setTab(tab + 1) : router.push({ pathname: '/check', params: { record: item.key } })} />}>
    <Copy>{region.subject}</Copy><Title>{region.topic}</Title>
    {items.length > 1 && <ScrollView horizontal contentContainerStyle={{ gap: 6 }}>
      {items.map((q, i) => <Button key={q.key} label={'Soru ' + q.region.number} selected={i === index} onPress={() => setIndex(i)} />)}
    </ScrollView>}
    {!record && state.failed.length > 0 && <Card warm><Copy>{items.length} soru hazır. {state.failed.length} soru tamamlanamadı.</Copy>
      <Button label="Eksikleri yeniden dene" onPress={() => router.back()} /></Card>}
    <Copy>{region.text}</Copy>
    <ScrollView horizontal contentContainerStyle={{ gap: 5 }}>{tabs.map((label, i) =>
      <Button compact key={label} label={label} selected={tab === i} onPress={() => setTab(i)} />)}</ScrollView>
    {tab === 0 && <>
      <Card><Copy>{result.verification === 'confirmed' ? 'Doğru yanıt' : 'Yanıt doğrulanamadı'}</Copy>
        {result.verification === 'confirmed' && <Heading>{result.answer}</Heading>}</Card>
      {result.verification === 'confirmed' && <><Heading>Adım adım</Heading><Copy>{result.explanation}</Copy>
        <Heading>Başka nasıl anlatırım?</Heading><Copy>{result.alternative}</Copy></>}
    </>}
    {tab === 1 && <>
      <Card><Heading>Gözlem</Heading><Copy>Veli bildirimi · {attempt.status}</Copy>
        {!!attempt.response?.trim() && <Copy>Bildirilen yanıt · {attempt.response}</Copy>}
        {!!attempt.note?.trim() && <Copy>Veli notu · {attempt.note}</Copy>}</Card>
      <Heading>Olası açıklama</Heading>
      <Copy>{result.observation?.hypothesis ?? (!state.account && region.id === 'm1' && attempt.response?.trim() === '4/6' ? 'Pay ve payda ayrı ayrı toplanmış olabilir. Çocuğunuzdan ilk adımı göstermesini isteyin.' : 'Bu yanıtın nasıl bulunduğunu henüz bilmiyoruz.')}</Copy>
      <Heading>Neyi kontrol edelim?</Heading><Copy>{result.prerequisite}</Copy><Copy>{result.observation?.check ?? result.opening}</Copy>
    </>}
    {tab === 2 && <>
      <Heading>Şöyle başlayın</Heading>
      <Card><Art name="mascot" style={{ width: 102, height: 68, borderRadius: 17, alignSelf: 'flex-end' }} />
        <Text style={[s.heading, s.serif, { fontSize: 29 }]}>“{result.opening}”</Text></Card>
      <Heading>Birlikte deneyin · 2 dk</Heading><Copy>{result.activity}</Copy>
      <Heading>Hâlâ zorlanıyorsa</Heading><Copy>{result.fallback}</Copy>
    </>}
  </Screen>;
}
