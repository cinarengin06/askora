import { Redirect, useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { Art } from '../src/art';
import { useAskora } from '../src/state';
import { Button, Copy, Screen, Title } from '../src/ui';

export default function Welcome() {
  const router = useRouter();
  const state = useAskora();
  const { width } = useWindowDimensions();
  const artWidth = Math.min(560, width) - 40;
  if (!state.ready) return <Screen>{null}</Screen>;
  if (state.returning) return <Redirect href="/home" />;
  if (state.account) return <Redirect href="/profile" />;
  return <Screen footer={<><Button primary label="Başlayalım" onPress={() => router.push('/intro')} />
    <Button label="Örneği incele" onPress={() => router.push('/home')} /></>}>
    <Art name="family" style={{ width: artWidth, height: artWidth * 0.9, borderRadius: 23 }} />
    <Title serif>Bir soru, yan yana.</Title>
    <Copy>Çocuğunuza nasıl yardımcı olacağınızı keşfedin.</Copy>
  </Screen>;
}
