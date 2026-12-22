import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Account } from '../src/account';
import { Brand, c } from '../src/ui';

void SplashScreen.preventAutoHideAsync();

function LaunchCover({ onFinish }: { onFinish: () => void }) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(260, width * 0.73, height * 0.42);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!loaded) {
      const fallback = setTimeout(() => setLoaded(true), 800);
      return () => clearTimeout(fallback);
    }
    void SplashScreen.hideAsync();
    const timer = setTimeout(onFinish, 1300);
    return () => clearTimeout(timer);
  }, [loaded, onFinish]);

  return <View style={styles.cover} accessibilityViewIsModal>
    <View style={[styles.brand, { bottom: height / 2 + size / 2 + 28 }]}>
      <Brand />
    </View>
    <View style={{ width: size, height: size }}>
      <View style={[styles.frame, { transform: [{ rotate: '-6deg' }] }]} />
      <Image source={require('../assets/splash.png')} accessible={false}
        onLoadEnd={() => setLoaded(true)} style={styles.art} />
    </View>
    <Text style={[styles.tagline, { top: height / 2 + size / 2 + 30 }]}>Ora ben!{'\n'}Her Zor Soruda Yanındayım :)</Text>
  </View>;
}

export default function Layout() {
  const [launching, setLaunching] = useState(true);
  const finish = useCallback(() => setLaunching(false), []);
  return <View style={styles.root}>
    <StatusBar style="dark" />
    <View style={styles.root} pointerEvents={launching ? 'none' : 'auto'}
      accessibilityElementsHidden={launching} importantForAccessibility={launching ? 'no-hide-descendants' : 'auto'}>
      <Account><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }} /></Account>
    </View>
    {launching && <LaunchCover onFinish={finish} />}
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  cover: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background },
  brand: { position: 'absolute' },
  frame: { ...StyleSheet.absoluteFillObject, backgroundColor: c.surface, borderRadius: 52 },
  art: { width: '100%', height: '100%', borderRadius: 52 },
  tagline: { position: 'absolute', paddingHorizontal: 16, lineHeight: 30, color: c.text, fontSize: 23, fontWeight: '600', letterSpacing: -0.5, textAlign: 'center' },
});
