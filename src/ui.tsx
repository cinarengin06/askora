import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import token from '../tokens.json';
import { EMAIL_LOGIN_ENABLED } from './features';

export const c = token;
const logo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="20" fill="#fffdf7"/><path d="M21 52L39 21" stroke="#7927a5" stroke-width="15" stroke-linecap="round"/><path d="M43 56L56 34" stroke="#ffb37c" stroke-width="15" stroke-linecap="round"/></svg>';
export function Brand() {
  return <View style={s.brandRow}><SvgXml xml={logo} width={40} height={40} /><Text style={s.brand}>Askora</Text></View>;
}
export function ProgressDots({ active, total = 2 }: { active: number; total?: number }) {
  return <View accessibilityLabel={`Tanıtım ${active + 1} / ${total}`} style={s.dots}>
    {Array.from({ length: total }, (_, index) => <View key={index} style={[s.dot, index === active && s.activeDot]} />)}
  </View>;
}
export function Copy({ children }: { children: ReactNode }) { return <Text style={s.copy}>{children}</Text>; }
export function Title({ children, serif = false }: { children: ReactNode; serif?: boolean }) {
  return <Text accessibilityRole="header" style={[s.title, serif && s.serif]}>{children}</Text>;
}
export function Heading({ children }: { children: ReactNode }) { return <Text accessibilityRole="header" style={s.heading}>{children}</Text>; }
export function Card({ children, warm = false }: { children: ReactNode; warm?: boolean }) {
  return <View style={[s.card, warm && { backgroundColor: c.warmSurface }]}>{children}</View>;
}
export function Button({ label, onPress, primary = false, selected, disabled = false, icon, compact = false }: {
  label: string; onPress: () => void; primary?: boolean; selected?: boolean; disabled?: boolean; compact?: boolean; icon?: keyof typeof Feather.glyphMap;
}) {
  const color = primary ? c.onPrimary : c.text;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, compact && { paddingHorizontal: 8 }, primary && s.primary, selected && s.selected, (pressed || disabled) && { opacity: 0.55 }]}>
    {icon && <Feather name={icon} color={color} size={20} />}
    <Text style={[s.buttonText, { color }, compact && { fontSize: 14 }]}>{selected ? '✓  ' : ''}{label}</Text>
  </Pressable>;
}
export function Screen({ children, nav = false, footer, modeBadge = true }: { children: ReactNode; nav?: boolean; footer?: ReactNode; modeBadge?: boolean }) {
  const router = useRouter();
  const mode = process.env.EXPO_PUBLIC_ASKORA_MODE === 'demo' ? 'Demo' : EMAIL_LOGIN_ENABLED ? null : 'AI';
  return <SafeAreaView style={s.safe}>
    <View style={s.header}>
      {router.canGoBack() && <Pressable accessibilityRole="button" accessibilityLabel="Geri" style={s.icon} onPress={() => router.back()}><Feather name="chevron-left" size={24} color={c.text} /></Pressable>}
      <View style={{ flex: 1 }} />
      {modeBadge && mode && <Text style={s.badge}>{mode}</Text>}
    </View>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>{children}</ScrollView>
    {footer && <View style={s.footer}>{footer}</View>}
    {nav && <View style={s.nav}>
      {([{ label: 'Soru ekle', href: '/home', icon: 'camera' }, { label: 'Gelişim', href: '/progress', icon: 'bar-chart-2' },
        { label: 'Geçmiş', href: '/history', icon: 'clock' }, { label: 'Profil', href: '/profile', icon: 'user' }] as const).map(item =>
        <Pressable accessibilityRole="button" key={item.href} style={s.navItem} onPress={() => router.navigate(item.href)}>
          <Feather name={item.icon} size={19} color={c.primary} /><Text style={s.navText}>{item.label}</Text>
        </Pressable>)}
    </View>}
  </SafeAreaView>;
}
export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.background },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 18, gap: 5 },
  icon: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
  brand: { color: c.text, fontSize: 27, fontWeight: '900', letterSpacing: -1, flex: 1 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  dots: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 8, backgroundColor: '#d9c7df' },
  activeDot: { width: 24, backgroundColor: c.primary },
  badge: { color: c.primary, backgroundColor: c.surface, borderRadius: 12, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 4, fontWeight: '700' },
  body: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 22, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  footer: { paddingHorizontal: 20, paddingVertical: 8, gap: 4, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { color: c.text, fontWeight: '800', fontSize: 35, letterSpacing: -0.9 },
  serif: { fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }) },
  heading: { color: c.text, fontWeight: '800', fontSize: 22, letterSpacing: -0.4 },
  copy: { color: c.secondaryText, fontSize: 16, lineHeight: 24 },
  card: { backgroundColor: c.surface, borderRadius: c.radius, padding: 16, gap: 8 },
  button: { minHeight: c.minimumTouchTarget, borderRadius: 15, borderWidth: 1, borderColor: '#e5d7df', paddingVertical: 10, paddingHorizontal: 13,
    flexDirection: 'row', gap: 9, justifyContent: 'center', alignItems: 'center' },
  primary: { backgroundColor: c.primary, borderColor: c.primary },
  selected: { backgroundColor: c.surface, borderColor: c.primary },
  buttonText: { fontSize: 16, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#eee1eb', paddingHorizontal: 8 },
  navItem: { flex: 1, minHeight: 52, justifyContent: 'center', alignItems: 'center', gap: 3 },
  navText: { fontSize: 12, textAlign: 'center', color: c.text, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { minHeight: 49, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5d7df', borderRadius: 13, padding: 12, fontSize: 16, color: c.text },
});
