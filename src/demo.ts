import fixture from '../demo.json';
import { pageSchema, resultSchema, type AnalysisService, type Result } from './services';

type Lesson = [string, string, string, string, string, [string, string], string];
const lessons: Record<string, Lesson> = {
  m1: ['Kesirlerde toplama','Bir yarım iki çeyrektir. Üç çeyreğe iki çeyrek ekleyince beş çeyrek olur.','Bir yarımı çeyreklerle gösterme','Bir kâğıdı ikiye, ardından dörde katlayın. İki çeyreği boyayın.','⅓ + ⅙ kaç eder?',['½','2/9'],'⅓, iki altıda birdir. Bir altıda bir daha ekleyince 3/6, yani ½ olur.'],
  m2: ['Kesirleri karşılaştırma','Aynı bütün üç eş parçaya ayrılırsa her parça dörtte birden büyüktür.','Eş parçaların büyüklüğü','Eş uzunlukta iki şeridi üçe ve dörde bölüp birer parçayı karşılaştırın.','Hangisi daha büyük?',['1/2','1/3'],'Bir bütünü daha az eş parçaya bölerseniz her parça daha büyük olur.'],
  m3: ['Eşdeğer kesirler','Her yarımı ikiye bölerseniz toplam dört eş parça oluşur. Yarım, bu parçalardan ikisidir.','Aynı miktarı farklı eş parçalarla gösterme','Bir dikdörtgenin yarısını boyayın ve şekli dört eş parçaya bölün.','½ = ?/6',['3','2'],'Altı eş parçanın yarısında üç parça vardır.'],
  f1: ['Kuvvet ve hareket','İki kuvvet aynı yönü gösterdiği için büyüklükleri toplanır.','Kuvvet oklarının yönü','Bir kutuyu ikiniz aynı yöne itiyormuş gibi canlandırın.','Aynı yönde 4 N ve 1 N kaç N eder?',['5 N','3 N'],'Oklar aynı yönü gösterdiği için 4 ve 1 toplanır.'],
  t1: ['Metinden çıkarım','“Yağmur dindi” ifadesi Ela’nın şemsiyesini kapatma nedenini verir.','Metindeki kanıt sözcüğü','İlk cümleyi yeniden okuyup “dindi” sözcüğünün altını çizin.','Ela’nın şemsiyesini kapatmasının nedeni hangisi?',['Yağmurun durması','Rüzgârın başlaması'],'İlk cümlede yağmurun durduğu söyleniyor.'],
  s1: ['Kronolojik sıralama','Küçük yıl sayısı daha erken bir tarihi gösterir.','Zaman çizgisinin yönü','Yılları küçük kâğıtlara yazıp soldan sağa sıralayın.','Hangisi daha önce yaşanmıştır?',['1918','1921'],'1918, 1921’den küçük olduğu için zaman çizgisinde önce gelir.'],
  d1: ['İstişare','Karar öncesi başkalarının görüşünü almaya istişare denir.','Danışma ile tek başına karar verme arasındaki fark','Evde birlikte yapılacak bir etkinlik seçmeden önce herkesin fikrini sorun.','Hangisi istişareye örnektir?',['Aileye tatil planını danışmak','Kararı tek başına vermek'],'İstişarede karar öncesi başkalarının görüşü alınır.'],
};
const recipes = {
  multi: ['m1','m2','m3'], single: ['m1'], blur: ['m1'], shared: ['t1','t2'], subjects: ['m1','f1','t1','s1','d1'],
};
export const demoService: AnalysisService = {
  async detect({ example = 'multi' }) {
    const shared = example === 'shared' ? { paragraph: 'Yağmur dindi. Ela şemsiyesini kapattı.' } : {};
    return pageSchema.parse({ id: 'demo-' + example, shared, regions: recipes[example].map((id, index, all) => {
      const item = fixture.items.find(item => item.id === (id === 't2' ? 't1' : id))!;
      return { id, number: index + 1, subject: item.subject, topic: lessons[item.id][0],
        text: id === 't2' ? 'Yağmurun durduğunu hangi sözcük gösterir?' : example === 'blur' ? 'Soru okunamıyor.' : item.text,
        bbox: [0.05, index / all.length, 0.9, 0.9 / all.length], sharedRegionIds: Object.keys(shared), readable: example !== 'blur' };
    }) });
  },
  async solve({ region }) {
    const item = fixture.items.find(item => item.id === (region.id === 't2' ? 't1' : region.id));
    if (!item || !region.readable) throw new Error('Soru okunamıyor.');
    const [, explanation, prerequisite, activity, prompt, choices, reason] = lessons[item.id];
    const alternate = region.number % 2 === 0;
    const result: Result = { answer: region.id === 't2' ? 'Dindi' : item.answer, explanation, prerequisite,
      activity, opening: item.check, alternative: activity, fallback: 'İlk adımı birlikte gösterin, sonra yeni örnekte sırayı ona bırakın.',
      verification: 'confirmed', check: { prompt, choices: alternate ? [choices[1], choices[0]] : choices, correct: alternate ? 1 : 0, reason } };
    return resultSchema.parse(result);
  },
};
