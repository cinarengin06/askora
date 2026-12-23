import { useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Button, Copy, c } from './ui';
import type { Region } from './services';

type Box = Region['bbox'];
type Camera = { zoom: number; x: number; y: number };
const initial = { zoom: 1, x: 0, y: 0 };
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const percent = (value: number): `${number}%` => `${value*100}%`;
const corners = [[0,0],[1,0],[0,1],[1,1]];
function rotate([x,y,w,h]: Box): Box {
  return [Math.max(0, 1-y-h), x, h, w];
}
function original(region: Region) {
  let box = region.bbox;
  for (let angle = region.rotation ?? 0; angle < 360 && angle > 0; angle += 90) box = rotate(box);
  return box;
}
type Props = { uri: string; regions: Region[]; save: (region: Region) => void };
export function RegionEditor({ uri, regions, save }: Props) {
  const [active, setActive] = useState<Region>();
  const [ratio, setRatio] = useState(1);
  return <>
    <Pressable disabled={!regions.length} accessibilityLabel="Fotoğrafı büyüt ve sınırları düzenle"
      onPress={() => setActive(regions[0])} style={{ aspectRatio: ratio, width: '100%' }}>
      <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="contain"
        onLoad={e => setRatio(e.nativeEvent.source.width / e.nativeEvent.source.height)} />
      {regions.map(region => {
        const [x,y,w,h] = original(region);
        return <Pressable key={region.id} accessibilityLabel={region.number + '. soruyu düzenle'}
          onPress={e => { e.stopPropagation(); setActive(region); }}
          style={[styles.box,{left:percent(x),top:percent(y),width:percent(w),height:percent(h)}]}>
          <Text style={styles.badge}>{region.number}</Text>
        </Pressable>;
      })}
    </Pressable>
    {regions.map(region => <Button key={region.id} icon="crop"
      label={regions.length === 1 ? 'Soruyu düzenle' : region.number + '. soru · Sınırları düzenle' + (region.rotation ? ' · ' + region.rotation + '°' : '')}
      onPress={() => setActive(region)} />)}
    {active && <Editor uri={uri} region={active} ratio={ratio} close={() => setActive(undefined)}
      save={item => { save(item); setActive(undefined); }} />}
  </>;
}

function Editor({ uri, region, ratio, close, save }: Pick<Props,'uri'|'save'> & {
  region: Region; ratio: number; close: () => void;
}) {
  const [box,setBox] = useState<Box>(region.bbox);
  const [angle,setAngle] = useState(region.rotation ?? 0);
  const [camera,setCamera] = useState(initial);
  const [size,setSize] = useState({width: 1,height: 1});
  const gesture = useRef<{camera: Camera; box: Box; x:number; y:number; distance:number; handle:number} | null>(null);
  const sideways = angle % 180 !== 0;
  const aspect = sideways ? 1/ratio : ratio;
  const W = Math.max(1, Math.min(size.width-36,(size.height-36)*aspect));
  const H = W/aspect;
  const w = W*camera.zoom, h = H*camera.zoom;
  const left = (size.width-w)/2+camera.x, top = (size.height-h)/2+camera.y;
  const [x,y,bw,bh] = box;
  function moveCamera(base: Camera, scale:number, px:number, py:number, dx=0, dy=0) {
    const zoom = clamp(scale,1,6);
    const mx = Math.max(0,(W*zoom-size.width+36)/2), my = Math.max(0,(H*zoom-size.height+36)/2);
    setCamera({zoom, x:clamp(px+(base.x-px)*zoom/base.zoom+dx,-mx,mx),
      y:clamp(py+(base.y-py)*zoom/base.zoom+dy,-my,my)});
  }
  function touch(e:GestureResponderEvent, reset=false) {
    const [a,b] = e.nativeEvent.touches;
    if (!a) { gesture.current=null; return; }
    const px = b ? (a.locationX+b.locationX)/2 : a.locationX;
    const py = b ? (a.locationY+b.locationY)/2 : a.locationY;
    const distance = b ? Math.max(1,Math.hypot(a.pageX-b.pageX,a.pageY-b.pageY)) : 0;
    const start = gesture.current;
    if (reset || !start || !!start.distance !== !!distance) {
      const distances = corners.map(([i,j])=>Math.hypot(px-left-(x+i*bw)*w,py-top-(y+j*bh)*h));
      const nearest = Math.min(...distances);
      const inside = px>=left+x*w && px<=left+(x+bw)*w && py>=top+y*h && py<=top+(y+bh)*h;
      const handle = nearest<=28 ? distances.indexOf(nearest) : inside && camera.zoom===1 ? 4 : -1;
      gesture.current={camera,box,x:px,y:py,distance,handle};
      return;
    }
    const dx=px-start.x, dy=py-start.y;
    if (b || start.handle<0) {
      moveCamera(start.camera,start.camera.zoom*(b ? distance/start.distance : 1),
        start.x-size.width/2,start.y-size.height/2,dx,dy);
      return;
    }
    const [u,v,r,s]=start.box;
    if (start.handle===4) {
      setBox([clamp(u+dx/w,0,1-r),clamp(v+dy/h,0,1-s),r,s]);
      return;
    }
    const [right,bottom]=corners[start.handle];
    const minW=Math.min(r,0.025), minH=Math.min(s,0.025);
    const x1=right ? u : clamp(u+dx/w,0,u+r-minW);
    const y1=bottom ? v : clamp(v+dy/h,0,v+s-minH);
    const x2=right ? clamp(u+r+dx/w,u+minW,1) : u+r;
    const y2=bottom ? clamp(v+s+dy/h,v+minH,1) : v+s;
    setBox([x1,y1,Math.min(1-x1,x2-x1),Math.min(1-y1,y2-y1)]);
  }
  return <Modal visible animationType="fade" onRequestClose={close}>
    <SafeAreaView style={styles.screen}>
      <Text style={styles.heading}>{region.number}. soru · Sınırları düzenle</Text>
      <Copy>Köşeleri sürükle. İki parmakla yakınlaştır, büyüttüğün fotoğrafı kaydır.</Copy>
      <View style={styles.stage} onLayout={e=>setSize(e.nativeEvent.layout)}
        onStartShouldSetResponder={()=>true} onResponderGrant={e=>touch(e,true)}
        onResponderMove={e=>touch(e)} onResponderRelease={()=>{gesture.current=null;}}
        onResponderTerminate={()=>{gesture.current=null;}}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image source={{uri}} resizeMode="stretch" style={{position:'absolute',
            width:sideways?h:w,height:sideways?w:h,left:left+(sideways?(w-h)/2:0),
            top:top+(sideways?(h-w)/2:0),transform:[{rotate:angle+'deg'}]}} />
          <View style={[styles.box,{left:left+x*w,top:top+y*h,width:bw*w,height:bh*h}]}>
            {corners.map(([i,j],index)=><View key={index} style={[styles.handle,
              i?{right:-12}:{left:-12}, j?{bottom:-12}:{top:-12}]} />)}
          </View>
        </View>
      </View>
      <View style={styles.row}>
        {([['minus','Uzaklaştır',()=>moveCamera(camera,camera.zoom/1.5,0,0)],
          ['maximize','Ekrana sığdır',()=>setCamera(initial)],
          ['plus','Yakınlaştır',()=>moveCamera(camera,camera.zoom*1.5,0,0)],
          ['rotate-cw','Sağa döndür',()=>{setAngle((angle+90)%360);setBox(rotate(box));setCamera(initial);}]
        ] as const).map(([icon,label,press])=><Pressable key={icon} accessibilityRole="button" accessibilityLabel={label}
          onPress={press} style={styles.tool}><Feather name={icon} size={22} color={c.primary}/></Pressable>)}
        <Text style={{color:c.text}}>{Math.round(camera.zoom*100)}%</Text>
      </View>
      <View style={styles.row}>
        <Button label="Vazgeç" onPress={close}/>
        <Button primary label="Kaydet" onPress={()=>save({...region,bbox:box,rotation:angle,readable:true})}/>
      </View>
    </SafeAreaView>
  </Modal>;
}
const styles=StyleSheet.create({
  screen:{flex:1,backgroundColor:c.background,paddingHorizontal:14,gap:10,paddingVertical:8},
  heading:{fontSize:20,fontWeight:'700',color:c.text},
  stage:{flex:1,overflow:'hidden',borderRadius:16,backgroundColor:c.surface},
  box:{position:'absolute',borderWidth:2,borderColor:c.primary,backgroundColor:'rgba(121,39,165,0.04)'},
  badge:{alignSelf:'flex-start',backgroundColor:c.primary,paddingHorizontal:6,color:c.onPrimary,fontWeight:'700'},
  handle:{position:'absolute',width:24,height:24,borderRadius:12,borderWidth:3,borderColor:c.primary,backgroundColor:c.accent},
  row:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:10},
  tool:{width:46,height:46,borderRadius:23,backgroundColor:c.surface,alignItems:'center',justifyContent:'center'},
});
