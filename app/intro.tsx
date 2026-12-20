import { useRouter } from 'expo-router';
import { Button, Card, Copy, Heading, Screen, Title } from '../src/ui';

export default function Intro() {
  const router = useRouter();
  return <Screen footer={<Button primary label="Profili hazırlayın" onPress={() => router.push('/profile')} />}>
    <Title>Bir fotoğrafla başlayın.</Title>
    <Card><Heading>Soruyu seçin</Heading><Copy>Sayfanın tamamını çekin ve incelemek istediğiniz soruları işaretleyin.</Copy></Card>
    <Card warm><Heading>Nasıl düşündüğünü keşfedin</Heading><Copy>Çözümü inceleyin ve hangi adımı kontrol edebileceğinizi görün.</Copy></Card>
    <Card><Heading>Birlikte deneyin</Heading><Copy>Hazır bir cümle ve kısa bir etkinlikle başlayın.</Copy></Card>
  </Screen>;
}
