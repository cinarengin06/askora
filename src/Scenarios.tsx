import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Line, Path, Rect, Text as Label } from 'react-native-svg';
import { Brand, Button, Card, Copy, Heading, Title, c } from './ui';

const lessons = [
  {
    subject: 'Matematik', title: 'Bahçenin yarısı', child: 'Ela',
    question: 'Dikdörtgen bahçenin köşeleri bir patikayla birleştiriliyor. Mor üçgenin alanı kaç metrekaredir?',
    answer: '8 × 6 = 48 m². Uzun kenarla kısa kenarı çarptım.',
    result: '24 m²', steps: ['Bahçenin tamamı 8 × 6 = 48 m².', 'Köşegen, bahçeyi üst üste gelebilen iki üçgene ayırır.', 'Mor bölge bu iki parçadan biri. 48 ÷ 2 = 24 m².'],
    focus: 'Ela mor bölgenin bahçenin ne kadarını kapladığını gösterebiliyor mu?',
    evidence: 'Ela dikdörtgenin alanını doğru bulmuş. İşleminde yalnızca mor bölgeyi ayıran adım görünmüyor.',
    feedback: 'Bahçenin tamamını doğru hesapladın. Şimdi patikanın üzerinden kâğıdı kessek elimizde kaç eş parça olur? Mor parça bunların kaçı?',
    guide: 'Bir dikdörtgen çizip köşegeninden kesin. İki parçayı üst üste koymasını ve neden ikiye böldüğünü anlatmasını isteyin.',
    check: 'Aynı biçimde bölünen 10 m × 4 m bir bahçenin yarısı kaç m² olur?', options: ['40 m²','20 m²'], correct: 1, why: '40 m² bütün bahçedir. İki eş parçadan biri 20 m² olur.',
  },
  {
    subject: 'Matematik', title: 'Hangi çizgi yükseklik?', child: 'Mert',
    question: 'A köşesinden BC tabanına ait yüksekliği çiz. Sonra üçgenin alanını bul. Her kare 1 cm × 1 cm.',
    answer: 'AB kenarını seçtim. Uzunluğu 5 cm. Alanı 8 × 5 ÷ 2 = 20 cm².',
    result: '16 cm²', steps: ['A’dan aşağı doğru, BC ile dik açı yapacak bir doğru parçası çiz.', 'Çizdiğin yükseklik 4 kare, yani 4 cm. Taban 8 cm.', 'Üçgenin alanı 8 × 4 ÷ 2 = 16 cm².'],
    focus: 'Mert tabana dik olan yüksekliği gösterebiliyor mu?',
    evidence: 'Mert alan formülünü doğru kurmuş. Ancak tabana dik uzaklık yerine eğik kenarı kullanmış.',
    feedback: 'İkiye bölmeyi hatırladın. Şimdi defterin köşesini BC üzerine koy. A’ya ulaşmak için hangi çizgiyi takip etmelisin?',
    guide: 'Çözümdeki kesikli çizgiyi kapatın. A noktasından tabana kadar kareleri saymasını isteyin.',
    check: 'Taban 8 cm kalır, yükseklik 2 cm olursa alan kaç cm² olur?', options: ['8 cm²','16 cm²'], correct: 0, why: '8 × 2 ÷ 2 = 8 cm². Yükseklik yarıya indiği için alan da yarıya iner.',
  },
  {
    subject: 'Fen Bilimleri', title: 'İki taraftan çekilirse', child: 'Deniz',
    question: 'Sürtünmesiz bir zemindeki kutuya aynı anda iki yatay kuvvet uygulanıyor. Bileşke kuvvetin büyüklüğü ve yönü nedir?',
    answer: '12 + 7 = 19 N. Sağdaki daha büyük, o yüzden sağa.',
    result: 'Sağa 5 N', steps: ['Oklar aynı doğrultuda, zıt yönlerde.', 'Sola 7 N, sağa uygulanan 12 N’un 7 N’luk kısmını dengeler.', '12 − 7 = 5 N kalır. Büyük kuvvet sağa yönelmiştir.'],
    focus: 'Deniz kuvvetlerin yönlerini oklarla açıklayabiliyor mu?',
    evidence: 'Deniz yönü doğru belirlemiş. Kuvvetleri toplarken okların zıt yönlü oluşunu hesaba katmamış.',
    feedback: 'Büyük okun yönünü doğru okudun. İki tarafta da 7 N olsaydı ne kalırdı? Şimdi sağa 5 N daha ekleyelim.',
    guide: 'İki farklı renkte ok çizin. Önce aynı yöne, ardından ters yönlere yerleştirip hangi durumda toplayacağını sorun.',
    check: 'İki ok da sağa dönseydi bileşke kaç N olurdu?', options: ['5 N','19 N'], correct: 1, why: 'Aynı yöndeki kuvvetler toplanır. 12 + 7 = 19 N sağa.',
  },
  {
    subject: 'Din Kültürü ve Ahlak Bilgisi', title: 'Bir sözün sorumluluğu', child: 'Zeynep',
    question: 'Sınıf grubuna “Yarın okul tatil!” mesajı geldi. Kaynağı belli değil. Haberi doğrulama ilkesi açısından önce ne yapmalısın?',
    answer: 'Arkadaşlarım hazırlık yapabilsin diye hemen diğer sınıfa gönderirim.',
    result: 'Önce kaynağı kontrol et', steps: ['Mesajda resmî duyuru veya kaynak yok.', 'Hucurât suresinin 6. ayetindeki haberin doğruluğunu araştırma ilkesi, yanlış bilgiyle birine zarar vermemeyi hatırlatır.', 'Öğretmene sor veya okulun duyurusuna bak. Doğrulanmamış haberi iletme.'],
    focus: 'Zeynep haberi paylaşmadan önce hangi kaynağa bakacağını söyleyebiliyor mu?',
    evidence: 'Zeynep arkadaşlarına yardım etmek istediğini söylüyor. Yanıtında haberin doğruluğunu nasıl kontrol edeceğine yer vermemiş.',
    feedback: 'Arkadaşlarını düşünmen çok güzel. Haber yanlışsa onlar ne yaşayabilir? Paylaşmadan önce kime sorabiliriz?',
    guide: 'Birlikte örnek bir duyuru yazın. Tarihi, kaynağı ve kimden doğrulanabileceğini sırayla bulmasını isteyin.',
    check: 'Aynı mesajı üç arkadaşın gönderdi. Bu, haberin doğru olduğunu kanıtlar mı?', options: ['Hayır','Evet'], correct: 0, why: 'Üç kişi de aynı kaynaksız mesajı iletmiş olabilir. Güvenilir bir kaynağa bakmak gerekir.',
  },
];

function Diagram({ id, solved=false }: { id:number; solved?:boolean }) {
  const ink = c.text, violet = c.primary;
  return <Svg viewBox="0 0 300 144" width="100%" height="100%" accessible accessibilityLabel={[
    'Sekize altı metrelik dikdörtgenin köşegeni altında mor üçgen',
    'BC sekiz kare, A tabandan dört kare yukarıda, AB beş santimetre',
    'Kutuyu sola yedi, sağa on iki newton çekiyor', 'Kaynağı belirsiz okul tatili mesajı',
  ][id]}>
    {id===0 ? <>
      <Rect x={78} y={10} width={144} height={108} rx={2} fill="#fff" stroke={ink} strokeWidth={2}/>
      <Path d="M78 10L222 118H78Z" fill="#CAA1ED" stroke={violet} strokeWidth={2}/>
      <Label x={150} y={138} textAnchor="middle" fill={ink} fontSize={15}>8 m</Label>
      <Label x={40} y={69} fill={ink} fontSize={15}>6 m</Label>
      <Label x={114} y={93} textAnchor="middle" fontSize={22} fill={ink}>?</Label>
    </> : id===1 ? <>
      {Array.from({length:11},(_,i)=><Line key={i} x1={40+i*22} x2={40+i*22} y1={18} y2={128} stroke="#D5C6DF"/>)}
      {Array.from({length:6},(_,i)=><Line key={i} y1={18+i*22} y2={18+i*22} x1={40} x2={260} stroke="#D5C6DF"/>)}
      <Path d="M62 106L128 18L238 106Z" fill="#BD91DE" fillOpacity={0.22} stroke={violet} strokeWidth={3}/>
      <Label x={124} y={14} fill={ink}>A</Label><Label x={49} y={119} fill={ink}>B</Label><Label x={241} y={119} fill={ink}>C</Label>
      {solved && <><Path d="M128 18V106" stroke={ink} strokeDasharray="5 3" strokeWidth={2}/><Path d="M128 96H138V106" stroke={ink} fill="none"/><Label x={134} y={77} fill={ink}>4 cm</Label></>}
    </> : id===2 ? <>
      <Rect x={100} y={42} width={68} height={62} rx={9} fill={c.accent} stroke={ink} strokeWidth={2}/>
      <Path d="M100 73H30M42 61L30 73L42 85" stroke={ink} strokeWidth={5} fill="none"/>
      <Path d="M168 73H288M276 61L288 73L276 85" stroke={violet} strokeWidth={5} fill="none"/>
      <Label x={49} y={48} fontSize={18} fill={ink}>7 N</Label><Label x={203} y={48} fontSize={18} fill={violet}>12 N</Label>
    </> : <>
      <Rect x={22} y={18} width={212} height={63} rx={21} fill={c.surface}/>
      <Label x={40} y={42} fill={violet} fontSize={12}>6/B • Sınıf grubu</Label>
      <Label x={40} y={65} fill={ink} fontSize={18} fontWeight="bold">Yarın okul tatil!</Label>
      <Circle cx={240} cy={92} r={32} fill={c.accent}/><Label x={240} y={104} textAnchor="middle" fontSize={36} fill={ink}>?</Label>
    </>}
  </Svg>;
}

const tabs = ['Çözüm','Veli Rehberi','Öğrenme Analizi'];
function Story({ id }: { id:number }) {
  const item = lessons[id];
  const [tab,setTab] = useState(0);
  const [choice,setChoice] = useState<number>();
  const [reveal,setReveal] = useState(false);
  return <>
    <Text style={styles.label}>{item.subject}  ·  6. sınıf</Text>
    <Title serif>{item.title}</Title>
    <View style={styles.paper}>
      <View style={{height:160}}><Diagram id={id} solved={reveal && tab===0}/></View>
      <Text style={styles.question}>{item.question}</Text>
    </View>
    <Card warm><Text style={styles.label}>Çocuğun cevabı · {item.child}</Text>
      <Text style={styles.quote}>“{item.answer}”</Text></Card>
    {!reveal ? <Button icon="eye" label="Askora’nın analizini göster" onPress={()=>setReveal(true)} /> : <>
      <View style={styles.tabs}>
        {tabs.map((name,index)=><Pressable key={name} accessibilityRole="tab" accessibilityState={{selected:tab===index}}
          onPress={()=>setTab(index)} style={[styles.tab,tab===index && {backgroundColor:c.primary}]}>
          <Text style={[styles.tabText,tab===index && {color:c.onPrimary}]}>{name}</Text></Pressable>)}
      </View>
      {tab===0 && <Card><Heading>{item.result}</Heading>
        {item.steps.map((step,i)=><View key={step} style={styles.row}>
          <Text style={styles.step}>{i+1}</Text><View style={{flex:1}}><Copy>{step}</Copy></View>
        </View>)}</Card>}
      {tab===2 && <Card><Heading>Neyi kontrol edelim?</Heading><Copy>{item.focus}</Copy>
        <Heading>Olası açıklama</Heading><Copy>{item.evidence}</Copy>
        <Text style={styles.note}>Bu yorum yalnızca bu örnekteki cevaba dayanıyor.</Text></Card>}
      {tab===1 && <Card><Heading>Birlikte deneyin</Heading><Copy>{item.guide}</Copy></Card>}
      <View style={styles.paper}><Text style={styles.label}>Çocuğa geri bildirim</Text>
        <Text style={styles.quote}>“{item.feedback}”</Text></View>
      <Heading>Şimdi sıra sende</Heading><Copy>{item.check}</Copy>
      {item.options.map((option,i)=><Button key={option} label={option} selected={choice===i} onPress={()=>setChoice(i)}/>)}
      {choice!==undefined && <Card warm={choice!==item.correct}><Heading>{choice===item.correct?'Doğru!':'Bir daha düşünelim'}</Heading><Copy>{item.why}</Copy></Card>}
    </>}
  </>;
}

export function Scenarios({ close, login }: { close:()=>void; login:()=>void }) {
  const [id,setId] = useState<number>();
  const back = () => id===undefined ? close() : setId(undefined);
  return <Modal visible animationType="slide" onRequestClose={back}>
    <SafeAreaView style={{flex:1,backgroundColor:c.background}}>
      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel={id===undefined?'Girişe dön':'Tüm örnekler'} onPress={back} style={styles.back}>
          <Feather name="arrow-left" size={23} color={c.primary}/>
        </Pressable>
        <Brand/><Text style={styles.label}>{id===undefined?'Demo':(id+1)+' / '+lessons.length}</Text>
      </View>
      <ScrollView key={id ?? 'all'} contentContainerStyle={styles.body}>
        {id===undefined ? <>
          <Title serif>Örnek Kullanım Senaryoları</Title>
          <Copy>6. sınıftan dört örnek. Bir soru seç, çocuğun nasıl düşündüğünü gör ve ona ne söyleyebileceğini keşfet.</Copy>
          {lessons.map((lesson,i)=><Pressable key={lesson.title} accessibilityRole="button" onPress={()=>setId(i)}
            style={({pressed})=>[styles.tile,{backgroundColor:i%2?c.warmSurface:c.surface,opacity:pressed?0.75:1}]}>
            <View style={styles.thumb}><Diagram id={i}/></View>
            <View style={{flex:1,gap:5}}><Text style={styles.label}>{lesson.subject}</Text><Text style={styles.question}>{lesson.title}</Text></View>
            <Feather name="chevron-right" size={20} color={c.primary}/>
          </Pressable>)}
        </> : <>
          <Story id={id}/>
          <Button label={id===lessons.length-1?'Tüm örneklere dön':'Sonraki örnek · '+lessons[id+1].subject}
            onPress={()=>setId(id===lessons.length-1?undefined:id+1)}/>
        </>}
      </ScrollView>
      <View style={styles.footer}><Button primary label="Sen de Hemen Sorularını Yükle" onPress={login}/></View>
    </SafeAreaView>
  </Modal>;
}
const styles=StyleSheet.create({
  body:{width:'100%',maxWidth:580,alignSelf:'center',padding:20,gap:14},
  bar:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20,paddingVertical:6},
  back:{height:44,width:44,justifyContent:'center'},
  footer:{width:'100%',maxWidth:580,alignSelf:'center',paddingHorizontal:20,paddingVertical:10},
  tile:{padding:13,borderRadius:22,flexDirection:'row',alignItems:'center',gap:10,minHeight:110},
  thumb:{backgroundColor:c.background,width:'34%',height:82,borderRadius:14,justifyContent:'center'},
  paper:{padding:16,borderRadius:20,backgroundColor:'#fff',borderWidth:1,borderColor:'#EADDEF',gap:10},
  label:{fontSize:13,lineHeight:18,color:c.primary,fontWeight:'700'},
  question:{fontSize:17,lineHeight:24,fontWeight:'700',color:c.text},
  quote:{fontSize:17,lineHeight:26,fontStyle:'italic',color:c.text},
  note:{fontSize:14,lineHeight:20,color:c.secondaryText},
  row:{flexDirection:'row',gap:10},
  step:{fontWeight:'800',fontSize:17,color:c.primary,lineHeight:24},
  tabs:{flexDirection:'row',backgroundColor:c.surface,padding:4,borderRadius:16},
  tab:{flex:1,minHeight:48,justifyContent:'center',borderRadius:13,padding:4},
  tabText:{color:c.text,fontSize:13,fontWeight:'700',textAlign:'center'},
});
