import { useEffect } from 'react';
import { ActivityIndicator, BackHandler, Modal, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { c } from './ui';

export function AnalysisLoader({ detecting = false }: { detecting?: boolean }) {
  const title = detecting ? 'Problemi Anlamaya Çalışıyorum' : 'Çözüm Önerileri Hazırlıyorum';
  const detail = detecting ? 'Fotoğraftaki sorular ve görseller inceleniyor…' : 'Çözüm ve veli rehberi hazırlanıyor…';

  useEffect(() => {
    if (!detecting) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, [detecting]);

  const content = (
    <View style={styles.screen} accessibilityViewIsModal accessible accessibilityRole="progressbar"
      accessibilityLabel={title + '. ' + detail} accessibilityState={{ busy: true }}>
      <View style={styles.halo}>
        <View style={styles.center}>
          <Feather name={detecting ? 'aperture' : 'book-open'} size={34} color={c.onPrimary} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <ActivityIndicator size="small" color={c.primary} style={{ marginTop: 14 }} />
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
  center: { width: 84, height: 84, borderRadius: 42, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
  title: { color: c.text, fontSize: 28, textAlign: 'center', fontWeight: '700', marginTop: 32 },
  detail: { color: c.secondaryText, fontSize: 16, lineHeight: 24, maxWidth: 290, marginTop: 10, textAlign: 'center' },
});
