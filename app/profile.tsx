import { useRouter } from 'expo-router';
import { TextInput, View } from 'react-native';
import { useAskora } from '../src/state';
import { Button, Copy, Heading, Screen, Title, s } from '../src/ui';

export default function Profile() {
  const router = useRouter();
  const state = useAskora();
  return <Screen nav={state.returning} footer={<Button primary label="Devam et" onPress={() => { void state.saveProfile().then(ok => { if (ok) router.replace('/home'); }); }} />}>
    <Title>Kimin için?</Title><Copy>Bu profil veliler içindir. Çocuğunuz için ayrı hesap gerekmez.</Copy>
    <Heading>Takma ad · İsteğe bağlı</Heading>
    <TextInput accessibilityLabel="Takma ad" style={s.field} placeholder="Örn. Deniz" value={state.alias} onChangeText={state.setAlias} maxLength={18} />
    <Heading>Sınıf</Heading>
    <View style={s.row}>{[4, 5, 6, 7, 8].map(grade =>
      <Button key={grade} label={grade + '. sınıf'} selected={state.grade === grade} onPress={() => state.setGrade(grade)} />)}</View>
    {!!state.profileError && <Copy>{state.profileError}</Copy>}
    {state.account ? <>
      <Copy>{state.account.anonymous ? 'E-posta girişi kapalı. Profiliniz bu cihazın geçici oturumuna bağlanır; uygulama verisi silinirse oturum geri alınamaz.' : 'Takma ad ve sınıf veli hesabınızla ilişkilendirilir.'}</Copy>
      {!state.account.anonymous && <Button label="Çıkış yap" onPress={() => void state.account?.client.auth.signOut({ scope: 'local' })} />}
    </> : <Copy>Demo sınıf tercihini cihazda saklar. Takma ad ve çalışmalar oturum boyunca görünür.</Copy>}
  </Screen>;
}
