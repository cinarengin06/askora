import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title, s } from '../src/ui';
import { View } from 'react-native';

export default function Check() {
  const { record } = useLocalSearchParams<{ record: string }>();
  const router = useRouter();
  const state = useAskora();
  const item = state.history.find(item => item.key === record);
  const saved = record ? state.checks[record] : undefined;
  const [choice, setChoice] = useState(saved?.outcome);
  const [assisted, setAssisted] = useState(saved?.assisted);
  if (!item) return <Screen><Copy>Kontrol için bir soru seçin.</Copy></Screen>;
  const check = item.result.check;
  return <Screen footer={<Button primary label={state.account ? 'Gelişime git' : 'Örnek haftayı incele'} onPress={() => router.push('/progress')} />}>
    <Title>Şimdi o denesin.</Title><Copy>Yanıtı söylemeden sorun. Nasıl düşündüğünü açıklamasını isteyin.</Copy>
    <Card><Heading>{check.prompt}</Heading></Card>
    {[...check.choices, 'Henüz denemedik'].map((label, index) => <Button key={label} label={label} selected={choice === index}
      onPress={() => setChoice(index)} />)}
    {choice === 2 && <Copy>Daha sonra tekrar deneyebilirsiniz.</Copy>}
    {choice !== undefined && choice < 2 && <>
      <Heading>Nasıl yanıtladı?</Heading>
      <View style={s.row}><Button label="Yardımsız" selected={assisted === false} onPress={() => setAssisted(false)} />
        <Button label="İpucuyla" selected={assisted === true} onPress={() => setAssisted(true)} /></View>
    </>}
    {choice !== undefined && !saved && <Button label="Kontrolü kaydet" disabled={choice !== 2 && assisted === undefined} onPress={() => {
      setAssisted(choice === 2 ? undefined : assisted);
      state.setChecks(previous => ({ ...previous, [item.key]: { outcome: choice, assisted: assisted ?? false } }));
    }} />}
    {saved && <Card warm><Heading>{saved.outcome === 2 ? 'Henüz denenmedi' : saved.outcome === check.correct ? 'Doğru seçenek' : 'Birlikte tekrar bakın'}</Heading>
      {saved.outcome !== 2 && <><Copy>{check.reason}</Copy><Copy>{saved.assisted ? 'İpucuyla yanıtlandı.' : 'Yardımsız yanıtlandı.'} Gerekçesini de açıklamasını isteyin.</Copy></>}
      <Button label="Kaydı düzelt" onPress={() => state.setChecks(previous => { const next = { ...previous }; delete next[item.key]; return next; })} />
    </Card>}
  </Screen>;
}
