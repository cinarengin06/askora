import { Redirect, useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { Art } from '../src/art';
import { useAskora } from '../src/state';
import { Brand, Button, Copy, ProgressDots, Screen, Title } from '../src/ui';

export default function Welcome() {
  const router = useRouter();
  const state = useAskora();
  const { width } = useWindowDimensions();
  const artWidth = Math.min(560, width) - 40;
  if (!state.ready) return <Screen modeBadge={false}>
    <Brand />
    <Art name="family" style={{ width: artWidth, height: artWidth * 0.9, borderRadius: 23, alignSelf: 'center' }} />
    <Title serif>Ora ben!{'\n'}Her Zor Soruda Yanındayım :)</Title>
    <Copy>Çocuğunuzla öğrenme yolculuğunu hazırlıyoruz…</Copy>
  </Screen>;
  if (state.returning) return <Redirect href="/home" />;
  if (state.account) return <Redirect href="/profile" />;
  return <Screen modeBadge={false} footer={<Button primary label="Başlayalım" onPress={() => router.push('/intro')} />}>
    <Brand />
    <Art name="family" style={{ width: artWidth, height: artWidth * 0.9, borderRadius: 23, alignSelf: 'center' }} />
    <Copy>VELİLER İÇİN ÖĞRENME DESTEĞİ</Copy>
    <Title serif>Ora ben!{'\n'}Her Zor Soruda Yanındayım :)</Title>
    <Copy>Çocuğunuza nasıl yardımcı olacağınızı, küçük adımlarla keşfedin.</Copy>
    <ProgressDots active={0} />
  </Screen>;
}
