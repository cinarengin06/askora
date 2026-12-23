import { Stack, useRouter } from 'expo-router';
import { AnalysisLoader } from '../src/AnalysisLoader';
import { useState } from 'react';
import { Image, TextInput, View } from 'react-native';
import { pickPhoto, removePhoto } from '../src/photo';
import { solveSelected, statuses, type Attempt } from '../src/services';
import { useAskora } from '../src/state';
import { Button, Card, Copy, Heading, Screen, Title, s } from '../src/ui';

export default function AttemptScreen() {
  const router = useRouter();
  const state = useAskora();
  const [number, setNumber] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [undo, setUndo] = useState<Record<string, Attempt['status'] | undefined>>();
  const page = state.page;
  const questions = page?.regions.filter(q => state.selected.includes(q.id) && q.readable) ?? [];
  const question = questions[number];
  if (busy) return <><Stack.Screen options={{gestureEnabled:false}}/><AnalysisLoader /></>;
  if (!page || !question) return <Screen><Button label="Soru seç" onPress={() => router.replace('/selection')} /></Screen>;
  const attempt = state.attempts[question.id];
  function update(values: Partial<Attempt>) {
    if ('photo' in values && attempt?.photo !== values.photo) removePhoto(attempt?.photo);
    state.setAttempts(previous => ({ ...previous, [question.id]: { ...previous[question.id], ...values } }));
  }
  async function attach(camera: boolean) {
    try { const photo = await pickPhoto(camera); if (photo) update({ photo }); }
    catch (error) { setError(error instanceof Error ? error.message : 'Fotoğraf açılamadı.'); }
  }
  async function analyze() {
    if (!page || busy) return;
    setBusy(true); setError('');
    try {
      const pending = questions.filter(q => !state.results.some(item => item.region.id === q.id && item.attempt === state.attempts[q.id]));
      const settled = await solveSelected(state.service, page, pending.map(q => q.id), state.attempts, state.grade, state.photo);
      const done = settled.flatMap(entry => entry.status === 'fulfilled' ? [entry.value] : []);
      const failed = pending.filter((_, index) => settled[index].status === 'rejected').map(q => q.id);
      state.store(done);
      const current = [...state.results.filter(item => !pending.some(q => q.id === item.region.id)), ...done];
      state.setResults(questions.flatMap(q => current.filter(item => item.region.id === q.id)));
      state.setFailed(failed);
      if (current.some(item => state.selected.includes(item.region.id))) {
        if (state.account && failed.length === 0) {
          state.releasePhotos();
          router.replace('/results');
        } else router.push('/results');
      }
      else {
        const firstFailure = settled.find(entry => entry.status === 'rejected');
        const reason = firstFailure?.status === 'rejected' ? firstFailure.reason : undefined;
        setError(reason instanceof Error ? reason.message : 'Analiz tamamlanamadı. Fotoğrafı ve bağlantıyı kontrol edip yeniden deneyin.');
      }
    } catch {
      setError('Sonuç açılamadı. Lütfen tekrar deneyin.');
    } finally { setBusy(false); }
  }
  const allReady = questions.every(q => state.attempts[q.id]?.status);
  const isExample = page.id.startsWith('demo-');
  return <Screen footer={<>{!!error && <Copy>{error}</Copy>}<Button primary label={busy ? 'Sorular işleniyor…' : error ? 'Tekrar dene' : isExample ? 'Örnek analizi gör' : 'Analiz et'} disabled={busy || !allReady} onPress={() => void analyze()} /></>}>
    <Stack.Screen options={{gestureEnabled:true}}/>
    <Title>Ne oldu?</Title>
    <View style={s.row}>{questions.map((q, index) => <Button key={q.id} label={'Soru ' + q.number + (state.attempts[q.id]?.status ? ' · Hazır' : '')}
      selected={number === index} onPress={() => { setNumber(index); setError(''); }} />)}</View>
    {question.sharedRegionIds.map(id => <Copy key={id}>{page.shared[id]}</Copy>)}
    <Card><Heading>{question.text}</Heading></Card>
    {statuses.map(status => <Button key={status} label={status} selected={attempt?.status === status} onPress={() => update({ status })} />)}
    {questions.length > 1 && attempt?.status && <Button label="Durumu hepsine uygula" onPress={() => {
      setUndo(Object.fromEntries(questions.map(q => [q.id, state.attempts[q.id]?.status])));
      state.setAttempts(Object.fromEntries(questions.map(q => [q.id, { ...state.attempts[q.id], status: attempt.status }])));
    }} />}
    {undo && <Button label="Toplu uygulamayı geri al" onPress={() => { state.setAttempts(previous => {
        const restored = { ...previous };
        for (const [id, status] of Object.entries(undo)) restored[id] = { ...previous[id], status: status! };
        return restored;
      });
      setUndo(undefined); }} />}
    <Heading>Çocuğun çözümü</Heading>
    <Copy>Sorunun üzerindeki işlemleri ve işaretlenen şıkkı da inceleyeceğiz. Çözüm ayrı bir sayfadaysa fotoğrafını ekleyebilirsiniz.</Copy>
    <TextInput key={question.id + '-response'} maxLength={500} accessibilityLabel="Çocuğun yanıtı" placeholder="Çocuğun yanıtı · İsteğe bağlı" style={s.field} value={attempt?.response ?? ''} onChangeText={response => update({ response })} />
    <TextInput key={question.id + '-note'} maxLength={1000} accessibilityLabel="Veli notu" placeholder="Veli notu · İsteğe bağlı" style={s.field} multiline value={attempt?.note ?? ''} onChangeText={note => update({ note })} />
    {attempt?.photo && <><Image accessibilityLabel="Ek çözüm fotoğrafı" source={{ uri: attempt.photo }} resizeMode="contain" style={{ height: 170 }} />
      <Button label="Ek çözüm fotoğrafını kaldır" onPress={() => update({ photo: undefined })} /></>}
    <View style={s.row}><Button label="Fotoğraf çek" onPress={() => void attach(true)} /><Button label="Galeriden ekle" onPress={() => void attach(false)} /></View>
    {!allReady && <Copy>Devam etmek için her soruya bir durum seçin.</Copy>}
  </Screen>;
}
