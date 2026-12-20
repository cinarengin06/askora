import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Button, Copy, c } from './ui';
import { type Region } from './services';

type Point = { x: number; y: number };
export function RegionEditor({ uri, regions, save }: {
  uri: string; regions: Region[]; save: (region: Region) => void;
}) {
  const [active, setActive] = useState<Region>();
  const [corner, setCorner] = useState<Point>();
  const [ratio, setRatio] = useState(1);
  const [width, setWidth] = useState(0);
  function tap(x: number, y: number) {
    if (!active || !width) return;
    const point = { x: Math.min(1, Math.max(0, x / width)), y: Math.min(1, Math.max(0, y * ratio / width)) };
    if (!corner) { setCorner(point); return; }
    const w = Math.abs(point.x - corner.x);
    const h = Math.abs(point.y - corner.y);
    if (w < 0.025 || h < 0.025) { setCorner(point); return; }
    save({ ...active, bbox: [Math.min(point.x, corner.x), Math.min(point.y, corner.y), w, h] });
    setCorner(undefined);
    setActive(undefined);
  }
  return <>
    <Pressable accessibilityLabel="Soru bölgeleri" onLayout={e => setWidth(e.nativeEvent.layout.width)}
      style={{ width: '100%', aspectRatio: ratio }} onPress={e => tap(e.nativeEvent.locationX, e.nativeEvent.locationY)}>
      <Image pointerEvents="none" source={{ uri }} style={{ width: '100%', height: '100%' }}
        onLoad={e => setRatio(e.nativeEvent.source.width / e.nativeEvent.source.height)} />
      {regions.map(region => {
        const [x, y, w, h] = region.bbox;
        return <View pointerEvents="none" key={region.id} style={{ position: 'absolute', borderWidth: 2,
          borderColor: active?.id === region.id ? c.accent : c.primary, left: x * width, top: y * width / ratio,
          width: w * width, height: h * width / ratio }} />;
      })}
      {corner && <View pointerEvents="none" style={{ position: 'absolute', width: 14, height: 14, borderRadius: 7,
        backgroundColor: c.primary, left: corner.x * width - 7, top: corner.y * width / ratio - 7 }} />}
    </Pressable>
    {active ? <>
      <Copy>{active.number}. soru için {corner ? 'karşı köşeye dokunun.' : 'bir köşeye dokunun.'} Şekilleri ve seçenekleri içine alın.</Copy>
      <Button label="Düzeltmeyi iptal et" onPress={() => { setActive(undefined); setCorner(undefined); }} />
    </> : regions.map(region => <Button key={region.id} label={region.number + '. sorunun sınırını düzelt'} onPress={() => setActive(region)} />)}
  </>;
}
