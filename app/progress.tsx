import { useAskora } from '../src/state';
import { Card, Copy, Heading, Screen, Title } from '../src/ui';

export default function Progress() {
  const state = useAskora();
  return <Screen nav>
    <Title>Gelişim</Title>
    <Card><Heading>Bu oturum</Heading><Copy>{state.history.length} soru incelendi · {Object.values(state.checks).filter(check => check.outcome !== 2).length} kontrol denendi.</Copy></Card>
  </Screen>;
}
