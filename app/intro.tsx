import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Art } from '../src/art';
import { Brand, Button, Copy, ProgressDots, Screen, Title, c } from '../src/ui';

const steps = [
  {
    number: '01',
    icon: 'crop' as const,
    title: 'Soruyu seçin',
    body: 'Sayfanın tamamını çekin. Birden çok soru varsa yalnızca seçtiklerinizi inceleyin.',
  },
  {
    number: '02',
    icon: 'search' as const,
    title: 'Nasıl düşündüğünü keşfedin',
    body: 'Çözümü ve öğrenme analizini birlikte görün; hangi adımı kontrol edeceğinizi anlayın.',
    warm: true,
  },
  {
    number: '03',
    icon: 'message-circle' as const,
    title: 'Birlikte deneyin',
    body: 'Hazır bir cümle, mini çalışma ve kısa kontrolle başlayın.',
  },
];

export default function Intro() {
  const router = useRouter();
  return <Screen modeBadge={false} footer={<>
    <Button primary label="Profili hazırlayın" onPress={() => router.push('/profile')} />
    <Button label="Örneği incele" onPress={() => router.replace('/home')} />
  </>}>
    <Brand />
    <View style={styles.progressLine}>
      <Text style={styles.stepLabel}>VELİLER İÇİN</Text>
      <Text style={styles.stepCount}>02 / 02</Text>
    </View>
    <Title>Bir fotoğrafla başlayın.</Title>
    <View style={styles.hero}>
      <View style={styles.heroArt}>
        <Art name="mascot" style={{ width: 90, height: 64, borderRadius: 16 }} />
      </View>
      <Copy>Fotoğraftan küçük, anlaşılır ve birlikte yapılabilir adımlara.</Copy>
    </View>
    <View style={styles.steps}>
      {steps.map(step => <View key={step.number} style={[styles.card, step.warm && styles.warmCard]}>
        <View style={styles.iconBubble}>
          <Feather name={step.icon} size={21} color={c.primary} />
        </View>
        <View style={styles.cardText}>
          <Text style={styles.number}>{step.number}</Text>
          <Text accessibilityRole="header" style={styles.cardTitle}>{step.title}</Text>
          <Text style={styles.cardCopy}>{step.body}</Text>
        </View>
      </View>)}
    </View>
    <ProgressDots active={1} />
  </Screen>;
}

const styles = StyleSheet.create({
  progressLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  stepLabel: { color: c.secondaryText, fontSize: 12, fontWeight: '800', letterSpacing: 1.1 },
  stepCount: { color: c.primary, fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, borderRadius: 20, padding: 12 },
  heroArt: { width: 90, height: 64, overflow: 'hidden', borderRadius: 16, backgroundColor: '#ead0f2' },
  steps: { gap: 10 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 13, borderRadius: 18, backgroundColor: '#fbf7fc', borderWidth: 1, borderColor: '#eee3f1' },
  warmCard: { backgroundColor: c.warmSurface, borderColor: '#f6e0cd' },
  iconBubble: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cardText: { flex: 1, gap: 2 },
  number: { color: c.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  cardTitle: { color: c.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  cardCopy: { color: c.secondaryText, fontSize: 14, lineHeight: 20 },
});
