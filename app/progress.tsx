import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title } from '../src/ui';

export default function Progress() {
  const router = useRouter();
  const state = useAskora();
  const [evidence, setEvidence] = useState(false);
  return <Screen nav>
    <Title>Gelişim</Title>
    <Card><Heading>Bu oturum</Heading><Copy>{state.history.length} soru incelendi · {Object.values(state.checks).filter(check => check.outcome !== 2).length} kontrol denendi.</Copy></Card>
    {!state.account && <>
    <Copy>Örnek hafta · 5 soru</Copy><Heading>Üç soruda aynı ipucu.</Heading>
    <Copy>İki farklı günde, üç örnek matematik sorusunda eş parçaları karşılaştırırken zorlanmış olabilir.</Copy>
    <Button label={evidence ? 'Kaynakları kapat' : 'Bunu neye dayanarak söylüyoruz?'} onPress={() => setEvidence(!evidence)} />
    {evidence && <Card><Heading>İki bağımsız örnek grubu</Heading>
      <Copy>Pazartesi · Aynı sayfada toplama ve karşılaştırma. Çizimde eş parçalar gösterilemedi.</Copy>
      <Copy>Perşembe · Ayrı bir sayfada eşdeğer kesir. Aynı miktar farklı parçalarla açıklanamadı.</Copy>
      <Copy>Fen ve Türkçe örnekleri bu beceriyle ilgili kanıt içermiyor.</Copy></Card>}
    <Card warm><Heading>Bu akşam · 5 dk</Heading><Copy>Bir yarımı iki farklı şekilde çizmesini isteyin. Ertesi gün yeni bir örneği yardımsız denesin.</Copy></Card>
    <Button label="Örnek çalışmayı aç" onPress={async () => {
      state.start(await state.service.detect({ example: 'single' }));
      router.push('/selection');
    }} />
    </>}
  </Screen>;
}
