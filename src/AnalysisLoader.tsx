import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { c } from './ui';

export function AnalysisLoader({ detecting = false }: { detecting?: boolean }) {
  const turn = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(true);
  const detail = detecting ? 'Fotoğraftaki sorular ve görseller inceleniyor…' : 'Çözüm ve veli rehberi hazırlanıyor…';

  useEffect(() => {
    let active = true;
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active) setReduceMotion(value);
    });
    return () => { active = false; listener.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const animation = Animated.loop(Animated.timing(turn, {
      toValue: 1, duration: 1800, easing: Easing.linear, useNativeDriver: true,
      isInteraction: false,
    }));
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, turn]);

  useEffect(() => {
    if (!detecting) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, [detecting]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const content = (
    <View style={styles.screen} accessibilityViewIsModal accessible accessibilityRole="progressbar"
      accessibilityLabel={'Problemi Anlamaya Çalışıyorum. ' + detail} accessibilityState={{ busy: true }}>
      <View style={styles.halo}>
        <Animated.View style={[styles.orbit, { transform: [{ rotate }] }]}>
          <View style={styles.dot} />
        </Animated.View>
        <View style={styles.center}>
          <Feather name={detecting ? 'aperture' : 'book-open'} size={34} color={c.onPrimary} />
        </View>
      </View>
      <Text style={styles.title}>Problemi Anlamaya Çalışıyorum</Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  );
  // The iOS photo picker may still be dismissing its own view controller.
  return detecting ? content : <Modal visible presentationStyle="fullScreen" animationType="none" onRequestClose={() => {}}>
    {content}
  </Modal>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center', padding: 28 },
  halo: { width: 136, height: 136, borderRadius: 68, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  orbit: { ...StyleSheet.absoluteFillObject, borderRadius: 68, borderWidth: 3, borderColor: 'transparent', borderTopColor: c.primary, alignItems: 'center' },
  dot: { width: 16, height: 16, borderRadius: 8, backgroundColor: c.accent, top: -9 },
  center: { width: 84, height: 84, borderRadius: 42, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
  title: { color: c.text, fontSize: 28, textAlign: 'center', fontWeight: '700', marginTop: 32 },
  detail: { color: c.secondaryText, fontSize: 16, lineHeight: 24, maxWidth: 290, marginTop: 10, textAlign: 'center' },
});
