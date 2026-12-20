import { useRouter } from 'expo-router';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title } from '../src/ui';

export default function History() {
  const router = useRouter();
  const state = useAskora();
  return <Screen nav><Title>Geçmiş</Title>
    {state.history.length === 0 && <Copy>Bu oturumda incelenen sorular burada görünür.</Copy>}
    {state.history.map(item => <Card key={item.key}><Heading>{item.region.topic}</Heading><Copy>{item.region.text}</Copy>
      <Button label="Sonucu aç" onPress={() => router.push({ pathname: '/results', params: { record: item.key } })} /></Card>)}
  </Screen>;
}
