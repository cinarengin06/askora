import { Redirect, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Art } from '../src/art';
import { useAskora } from '../src/state';
import { Brand, Button, Copy, ProgressDots, Screen, Title } from '../src/ui';

export default function Welcome() {
  const router = useRouter();
  const state = useAskora();
  const { width } = useWindowDimensions();
  const artWidth = Math.min(560, width) - 40;
  useEffect(() => {
    if (state.ready) {
      void SplashScreen.hideAsync();
      return;
    }
    const timer = setTimeout(() => void SplashScreen.hideAsync(), 1800);
    return () => clearTimeout(timer);
  }, [state.ready]);
  if (!state.ready) return <Screen modeBadge={false}>
    <Brand />
    <Art name="family" style={{ width: artWidth, height: artWidth * 0.9, borderRadius: 23, alignSelf: 'center' }} />
    <Title serif>Bir soru, yan yana.</Title>
    <Copy>Çocuğunuzla öğrenme yolculuğunu hazırlıyoruz…</Copy>
  </Screen>;
  if (state.returning) return <Redirect href="/home" />;
  if (state.account) return <Redirect href="/profile" />;
  return <Screen modeBadge={false} footer={<><Button primary label="Başlayalım" onPress={() => router.push('/intro')} />
    <Button label="Örneği incele" onPress={() => router.push('/home')} /></>}>
    <Brand />
    <Art name="family" style={{ width: artWidth, height: artWidth * 0.9, borderRadius: 23, alignSelf: 'center' }} />
    <Copy>VELİLER İÇİN ÖĞRENME DESTEĞİ</Copy>
    <Title serif>Bir soru, yan yana.</Title>
    <Copy>Çocuğunuza nasıl yardımcı olacağınızı, küçük adımlarla keşfedin.</Copy>
    <ProgressDots active={0} />
  </Screen>;
}
