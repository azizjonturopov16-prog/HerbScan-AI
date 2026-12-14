import type { MedicinalPlant } from '../types/plant.ts';

export const MEDICINAL_PLANTS: MedicinalPlant[] = [
  {
    id: 'matricaria-chamomilla',
    accessionCode: 'HS-001',
    uzbekName: 'Dorixona moychechagi',
    latinName: 'Matricaria chamomilla L.',
    family: 'Asteraceae',
    partUsed: 'Gul savatchalari (Flores Chamomillae)',
    imageUrl: '/src/assets/images/plant_chamomile_1797011748124.jpg',
    shortSummary: 'Mayda oq gulbargli va ichi bo‘sh konussimon sariq markazga ega bir yillik o‘tsimon o‘simlik.',
    botanicalDescription:
      'Dorixona moychechagi — Asteraceae oilasiga mansub, bo‘yi 15–50 sm gacha yetadigan xushbo‘y bir yillik o‘simlik. Poyasi tik, silliq va shoxlangan. Barglari ikki-uch karra patsimon bo‘lingan bo‘lib, ingichka ipcha ko‘rinishidagi bo‘laklardan iborat. Gul savatchalari chetida 12–18 ta oq tilsimon gulbarg va markazida ko‘plab sariq naychasimon gullar joylashgan; gul o‘rni kesib ko‘rilganda ichi bo‘sh bo‘lishi bilan boshqa turlardan ajralib turadi.',
    characteristics: [
      'Gul o‘rni konussimon ko‘tarilgan va kesilganda ichi bo‘sh (kovak)',
      'Barglari ingichka ipcha shaklida patsimon qirqilgan',
      'Xushbo‘y, olma hidiga o‘xshash mayin efir moyli hidga ega',
      'Poyasi tuksiz, silliq va yuqori qismidan shoxlanuvchi',
    ],
    traditionalUses: [
      'Xalq tabobatida ovqat hazm qilishdagi yengil noqulayliklar va qorin dam bo‘lishida damlama sifatida an’anaviy tarzda qo‘llanilgan.',
      'An’anaviy amaliyotda tinchlantiruvchi o‘t choyi hamda teri va og‘iz bo‘shlig‘ini chayish uchun ishlatilgan.',
    ],
    scientificEvidence:
      'Farmakognostik va dastlabki klinik tadqiqotlarda moychechak ekstraktlarining yengil yallig‘lanishga qarshi va spazmolitik faolligi o‘rganilgan. Biroq u hech qanday kasallikni davolovchi dori o‘rnini bosmaydi va tibbiy davolanish o‘rniga qo‘llanilmasligi lozim.',
    activeCompounds: [
      'Alfa-bisabolol va bisabolol oksidlari',
      'Xamazulen (efir moyi tarkibida)',
      'Apigenin va lyuteolin flavonoidlari',
      'Kumarinlar (umbelliferon, gerniarin)',
    ],
    safetyPrecautions: [
      'Asteraceae (murakkabguldoshlar) oilasi o‘simliklariga, jumladan ambroziya yoki xrizantemaga allergiyasi bor shaxslarda allergik reaksiya kuzatilishi mumkin.',
      'Yovvoyi tabiatda yig‘ishda tashqi ko‘rinishi o‘xshash turlardan aniq ajratish zarur.',
    ],
    lookalikeWarning:
      'Dorixona moychechagi sassiq romashka (Anthemis cotula) va hidsiz romashka (Tripleurospermum inodorum) bilan adashtirilishi mumkin. Anthemis cotula yoqimsiz hidli bo‘lib, terini qichishtirishi va allergiya chaqirishi mumkin.',
    contraindications: [
      'Murakkabguldoshlar oilasiga yuqori sezuvchanlikda qo‘llash mumkin emas.',
      'Qon suyultiruvchi (varfarin) yoki tinchlantiruvchi dorilar bilan birga qabul qilishdan oldin shifokor bilan maslahatlashing.',
      'Homiladorlik va emizish davrida shifokor nazoratisiz muntazam iste’mol qilish tavsiya etilmaydi.',
    ],
    featured: true,
  },
  {
    id: 'mentha-piperita',
    accessionCode: 'HS-002',
    uzbekName: 'Qalampir yalpiz',
    latinName: 'Mentha × piperita L.',
    family: 'Lamiaceae',
    partUsed: 'Barglari va yer ustki qismi (Folia Menthae piperitae)',
    imageUrl: '/src/assets/images/plant_peppermint_1797011748326.jpg',
    shortSummary: 'To‘rt qirrali poyali, tishli quyuq yashil bargli va kuchli mentol hidli ko‘p yillik duragay o‘simlik.',
    botanicalDescription:
      'Qalampir yalpiz — Lamiaceae (yasnotkadoshlar) oilasiga kiruvchi, suv yalpiz (Mentha aquatica) va boshoqli yalpiz (Mentha spicata) ning tabiiy duragayi bo‘lgan ko‘p yillik o‘t. Poyasi to‘rt qirrali, ko‘pincha binafsha-qizg‘ish tusli. Barglari qarama-qarshi joylashgan, cho‘zinchoq-tuxumsimon, chetlari o‘tkir arrasimon tishli va aniq tomirli.',
    characteristics: [
      'Poyasi aniq to‘rt qirrali, ko‘pincha to‘q binafsha tusga ega',
      'Barglari qarama-qarshi joylashgan, cheti o‘tkir tishli',
      'Barg ishqalanganda o‘tkir, sovutuvchi mentol hidi taraladi',
      'Qisqa bandli, yuzasida mayda efir moy bezchalari mavjud',
    ],
    traditionalUses: [
      'An’anaviy choy va damlama ko‘rinishida ovqatdan keyingi og‘irlik hissini kamaytirish uchun ichilgan.',
      'Xalq amaliyotida yengil bosh og‘rig‘i va nafas yo‘llari noqulayligida bug‘li ingalyatsiya yoki tashqi surtma sifatida ishlatilgan.',
    ],
    scientificEvidence:
      'Klinik tadqiqotlarda ichakda eriydigan qalampir yalpiz moyi kapsulalari ichak silliq mushaklarining spazmini yengillashtirishi mumkinligi ko‘rsatilgan. Oddiy barg choyi esa asosan yengil simptomlarni yumshatuvchi vosita sifatida o‘rganilgan; kasalliklarni davolash uchun shifokor tayinlagan muolaja o‘rnini bosa olmaydi.',
    activeCompounds: [
      'Mentol (efir moyining asosiy komponenti)',
      'Menton va mentil atsetat',
      'Rozmarin kislotasi',
      'Flavonoidlar (eriotsitrin, lyuteolin)',
    ],
    safetyPrecautions: [
      'Sof yalpiz efir moyini ichga suyultirmasdan qabul qilish xavfli va shilliq qavatni kuydirishi mumkin.',
      'Yosh bolalarning yuz va burun atrofiga mentol saqlovchi moy surtish nafas siqilishiga olib kelishi mumkin.',
    ],
    lookalikeWarning:
      'Yalpiz turlari ko‘plab yovvoyi Lamiaceae o‘simliklariga, jumladan hidli bo‘lmagan yoki achchiq ta’mli qichitqi va pulegium (Mentha pulegium — jigar uchun toksik pulegon moddasini saqlovchi yovvoyi yalpiz) turlariga o‘xshab ketishi mumkin.',
    contraindications: [
      'Gastroezofageal reflyuks kasalligi (GERD) va oshqozon kislotaliligi yuqori bo‘lganlarda jig‘ildon qaynashini kuchaytirishi mumkin.',
      'O‘t pufagi toshlari yoki og‘ir jigar kasalliklarida shifokor maslahatisiz qo‘llash tavsiya etilmaydi.',
      '2 yoshgacha bo‘lgan bolalarga efir moyi shakllari mutlaqo taqiqlanadi.',
    ],
    featured: true,
  },
  {
    id: 'hypericum-perforatum',
    accessionCode: 'HS-003',
    uzbekName: 'Teshik dalachoy',
    latinName: 'Hypericum perforatum L.',
    family: 'Hypericaceae',
    partUsed: 'Gullayotgan yer ustki qismi (Herba Hyperici)',
    imageUrl: '/src/assets/images/plant_st_johns_wort_1797011749368.jpg',
    shortSummary: 'Yorug‘likka tutilganda mayda shaffof nuqtalar ko‘rinadigan bargli va besh yaproqli sariq gulli ko‘p yillik o‘t.',
    botanicalDescription:
      'Teshik dalachoy — Hypericaceae oilasiga mansub ko‘p yillik o‘tsimon o‘simlik. Poyasi ikkita bo‘ylama qovurg‘ali bo‘lib, silindrsimon ko‘rinishda. Barglari mayda, oval shaklda, qarama-qarshi joylashgan; yorug‘likka tutib qaralganda barg plastinkasida mayda shaffof teshikchasimon bezchalar ko‘rinadi (nomi shundan olingan). Gullari yorqin sariq, 5 ta gulbargli va ko‘plab changchilarga ega.',
    characteristics: [
      'Barglar yorug‘likka tutilganda shaffof nuqtasimon bezchalar ko‘rinadi',
      'Poyasida qarama-qarshi ikkita bo‘ylama qirra (qovurg‘a) bor',
      'Yorqin sariq gulbarglari ezilganda qizil-binafsha rang chiqaradi',
      'Ko‘p sonli changchilar 3 ta tutamga birlashgan',
    ],
    traditionalUses: [
      'An’anaviy tabobatda ruhiy tushkunlik holatlarini yengillashtirish va tashqi mayda jarohatlarni parvarishlashda moyli ekstrakt hamda damlama sifatida ishlatilgan.',
      'Xalq amaliyotida me’da-ichak noqulayliklarida ham qo‘llanilgan.',
    ],
    scientificEvidence:
      'Klinik tadqiqotlarda standartlashtirilgan dalachoy ekstrakti yengil va o‘rta darajadagi depressiya belgilarida o‘rganilgan. Biroq boshqa dorilar bilan o‘ta jiddiy o‘zaro ta’sirlari tufayli uni o‘zboshimchalik bilan qabul qilish xavfli hisoblanadi.',
    activeCompounds: [
      'Giperitsin va psevdogiperitsin (naftodiantronlar)',
      'Giperforin (floroglyutsin hosilasi)',
      'Flavonoidlar (giperozid, rutin, kversetin)',
    ],
    safetyPrecautions: [
      'Dalachoy organizmdagi CYP450 jigar fermentlarini faollashtirib, ko‘plab hayotiy muhim dorilarning ta’sirini keskin kamaytirib yuboradi.',
      'Quyosh nuriga sezuvchanlikni (fotosezuvchanlik) oshirib, teri kuyishiga sabab bo‘lishi mumkin.',
    ],
    lookalikeWarning:
      'Hypericum turkumidagi boshqa turlar (masalan, H. maculatum — qirrali dalachoy) bilan adashtirilishi mumkin. Shuningdek, sariq gulli zaharli o‘simliklar, jumladan Senecio jacobaea (pirrolizidin alkaloidli zaharli gul) dan barg va poya tuzilishi bilan farqlash shart.',
    contraindications: [
      'Antidepressantlar (SSRI), qon suyultiruvchi dorilar, kontratseptiv tabletkalar, yurak glikozidlari va transplantatsiyadan keyingi dorilar bilan birga qo‘llash QAT’IYAN MUMKIN EMAS.',
      'Homiladorlik va laktatsiya davrida, shuningdek yorug‘likka sezuvchan terili insonlarda qo‘llanilmaydi.',
    ],
    featured: true,
  },
  {
    id: 'calendula-officinalis',
    accessionCode: 'HS-004',
    uzbekName: 'Dorixona tirnoqguli',
    latinName: 'Calendula officinalis L.',
    family: 'Asteraceae',
    partUsed: 'Gul savatchalari (Flores Calendulae)',
    imageUrl: '/src/assets/images/plant_calendula_1797011749310.jpg',
    shortSummary: 'To‘q sariq-oltin rangli ko‘p qatorli gulbarglar va yopishqoq tukli poyaga ega bir yillik dorivor gul.',
    botanicalDescription:
      'Dorixona tirnoqguli — Asteraceae oilasiga mansub, bo‘yi 30–60 sm bo‘lgan bir yillik o‘simlik. Poyasi qirrali, mayda bezli tuklar bilan qoplangan va biroz yopishqoq. Barglari navbatma-navbat joylashgan, cho‘zinchoq-teskari tuxumsimon. Gul savatchalari yirik, yorqin sariqdan to‘q zarg‘aldoq ranggacha, urug‘lari esa egilgan tirnoq shaklida bo‘ladi.',
    characteristics: [
      'Yirik to‘q sariq yoki oltin-sariq gul savatchalari',
      'Urug‘lari o‘roqsimon yoki tirnoqsimon egilgan shaklda',
      'Barglari va poyasi mayda tukli, yengil yopishqoq smolali hidga ega',
      'Gulbarglari quyosh chiqqanda ochilib, kechqurun yopiladi',
    ],
    traditionalUses: [
      'Xalq tabobatida terining yengil tirnalishi, qizarishi va og‘iz bo‘shlig‘ini chayish uchun malham hamda damlama sifatida qo‘llanilgan.',
      'An’anaviy ravishda tashqi parvarish va kosmetik vositalar tarkibida ishlatiladi.',
    ],
    scientificEvidence:
      'Laboratoriya va kichik klinik kuzatuvlarda tirnoqgul ekstraktlarining teri epitelizatsiyasini qo‘llab-quvvatlovchi va yengil yallig‘lanishga qarshi xususiyatlari qayd etilgan. Chuqur jarohatlar yoki infeksiyalarda shifokor davosi talab etiladi.',
    activeCompounds: [
      'Karotenoidlar (lyutein, zeaksantin, beta-karotin)',
      'Triterpen saponinlar (kalendulozidlar)',
      'Flavonoid glikozidlar (izoramnetin, kversetin)',
      'Efir moylari va shilliq moddalar',
    ],
    safetyPrecautions: [
      'Tashqi va ichki qo‘llashdan oldin murakkabguldoshlarga allergiya yo‘qligini tekshirish kerak.',
      'Yirik yoki yiringli yaralarga uy sharoitida tayyorlangan damlamalarni surtish xavfli.',
    ],
    lookalikeWarning:
      'Dekorativ baxmalgul (Tagetes) yoki boshqa sariq gullar bilan tashqi rang jihatidan o‘xshash bo‘lishi mumkin, ammo tirnoqgulning tirnoqsimon egilgan urug‘lari va barg tuzilishi uni aniq ajratib turadi.',
    contraindications: [
      'Asteraceae oilasi o‘simliklariga allergiyasi bor shaxslarda kontakt dermatit chaqirishi mumkin.',
      'Homiladorlik davrida ichga qabul qilish tavsiya etilmaydi.',
    ],
    featured: true,
  },
  {
    id: 'lavandula-angustifolia',
    accessionCode: 'HS-005',
    uzbekName: 'Tor bargli lavanda',
    latinName: 'Lavandula angustifolia Mill.',
    family: 'Lamiaceae',
    partUsed: 'Gullyotgan to‘pgullari (Flores Lavandulae)',
    imageUrl: '/src/assets/images/plant_lavender_1797011749786.jpg',
    shortSummary: 'Kumushrang-yashil tor chiziqli barglar va binafsharang boshoqsimon to‘pgullarga ega doimiy yashil buta.',
    botanicalDescription:
      'Tor bargli lavanda — Lamiaceae oilasiga mansub, bo‘yi 40–80 sm gacha o‘sadigan ko‘p yillik xushbo‘y yarim buta. Barglari qarama-qarshi, tor chiziqsimon, cheti biroz qayrilgan va mayda kulrang tuklar bilan qoplangan. Gullari poyaning uchida uzun bandli boshoqsimon to‘pgul hosil qiladi, rangi och ko‘kdan to‘q binafshagacha.',
    characteristics: [
      'Kumushrang-kulrang tusli tor chiziqsimon barglar',
      'Poya uchida halqasimon joylashgan binafsharang mayda gullar',
      'Aniq, nafis gul-efirli xushbo‘y hid',
      'Yog‘ochlashgan pastki shoxlar va to‘rt qirrali yosh poyalar',
    ],
    traditionalUses: [
      'Aromaterapiya va xalq tabobatida dam olishni qo‘llab-quvvatlash, uyqu oldidan tinchlanish uchun choy yoki xushbo‘y yostiqcha sifatida ishlatilgan.',
      'An’anaviy kosmetikada terini tinchlantiruvchi vosita sifatida qo‘llanilgan.',
    ],
    scientificEvidence:
      'Klinik tadqiqotlarda lavanda efir moyi tarkibidagi linalool va linalil atsetatning yengil xavotirlik holatlarida tinchlantiruvchi ta’siri o‘rganilgan. Og‘ir uyqu buzilishlari yoki nevrologik holatlarda shifokor bilan maslahatlashish shart.',
    activeCompounds: [
      'Linalil atsetat va linalool (monoterpenlar)',
      'Lavandulol va lavandulil atsetat',
      'Rozmarin kislotasi va taninlar',
    ],
    safetyPrecautions: [
      'Sof lavanda efir moyini ichga qabul qilish yoki suyultirmasdan teriga surtish allergik reaksiya berishi mumkin.',
      'Bolalarda efir moyini muntazam teriga surtishdan saqlanish lozim.',
    ],
    lookalikeWarning:
      'Lavandin (Lavandula × intermedia) va keng bargli lavanda (Lavandula latifolia) bilan tashqi ko‘rinishi yaqin; L. latifolia tarkibida kamfora miqdori yuqori bo‘lib, kimyoviy tarkibi farq qiladi.',
    contraindications: [
      'Efir moyiga allergik sezuvchanlikda qo‘llanilmaydi.',
      'Tinchlantiruvchi dori vositalari bilan birgalikda uyquchanlikni kuchaytirishi mumkin.',
    ],
  },
  {
    id: 'melissa-officinalis',
    accessionCode: 'HS-006',
    uzbekName: 'Limon o‘t (Melissa)',
    latinName: 'Melissa officinalis L.',
    family: 'Lamiaceae',
    partUsed: 'Barglari (Folia Melissae)',
    plateVariant: 'melissa',
    shortSummary: 'Yorqin limon hidli, yuraksimon-tuxumsimon burishgan bargli ko‘p yillik xushbo‘y o‘t.',
    botanicalDescription:
      'Limon o‘t — Lamiaceae oilasiga mansub ko‘p yillik o‘simlik. Poyasi to‘rt qirrali, shoxlangan, mayin tukli. Barglari bandli, keng tuxumsimon yoki yuraksimon, cheti kungurali tishli va to‘rsimon tomirlangan. Bargi barmoqlar orasida ishqalanganda aniq limon hidi chiqadi.',
    characteristics: [
      'Barglari ezilganda kuchli va toza limon hidi keladi',
      'Barg chetlari yumaloqroq kungurali tishli, yuzasi biroz g‘adir-budur',
      'Oq yoki och sariq mayda gullar barg qo‘ltig‘ida joylashadi',
      'To‘rt qirrali tik poya',
    ],
    traditionalUses: [
      'Xalq tabobatida tinchlantiruvchi choy sifatida asabiy taranglikni yumshatish va hazm jarayonini qo‘llab-quvvatlashda qo‘llanilgan.',
      'Yozgi salqin ichimlik va o‘tli damlamalar tarkibida ishlatiladi.',
    ],
    scientificEvidence:
      'Dastlabki tadqiqotlar rozmarin kislotasi saqlovchi melissa ekstraktlarining yengil tinchlantiruvchi va tashqi lab gerpesida virusga qarshi yordamchi ta’sirini o‘rgangan. Tibbiy muolaja o‘rnini bosmaydi.',
    activeCompounds: [
      'Tsitral (geranial va neral)',
      'Tsitronellal',
      'Rozmarin kislotasi',
      'Flavonoidlar va triterpenlar',
    ],
    safetyPrecautions: [
      'Qalqonsimon bez faoliyati bilan bog‘liq dorilar ichayotgan bemorlar shifokor maslahatisiz muntazam qabul qilmasliklari kerak.',
    ],
    lookalikeWarning:
      'Yalpiz, mushuk o‘ti (Nepeta cataria) va oq yasnotka (Lamium album) bilan barg shakli o‘xshash bo‘lishi mumkin; aniq limon hidi melissaning asosiy farqlovchi belgisidir.',
    contraindications: [
      'Gipotireoz (qalqonsimon bez faoliyati susayishi) da ehtiyotkorlik talab etiladi.',
      'Sedativ preparatlar bilan birga qabul qilinganda uyquchanlikni oshirishi mumkin.',
    ],
  },
  {
    id: 'rosa-canina',
    accessionCode: 'HS-007',
    uzbekName: 'Itburun na’matak',
    latinName: 'Rosa canina L.',
    family: 'Rosaceae',
    partUsed: 'Mevalari (Fructus Rosae)',
    plateVariant: 'rosehip',
    shortSummary: 'Ilgaksimon tikanli shoxlari, pushti-oq gullari va qizil soxta mevalari bilan tanilgan yovvoyi buta.',
    botanicalDescription:
      'Itburun na’matak — Rosaceae (ra’noguldoshlar) oilasiga kiruvchi, bo‘yi 1.5–3 metrgacha yetadigan tikanli buta. Barglari toq patsimon murakkab, 5–7 ta tishli bargchadan tashkil topgan. Gullari 5 yaproqli, och pushti yoki oq. Mevalari kuzda pishib, yorqin qizil yoki to‘q zarg‘aldoq rangga kiradi; ichida tukli qattiq urug‘lari joylashgan.',
    characteristics: [
      'Shoxlarida pastga egilgan mustahkam tikanlar mavjud',
      '5–7 ta bargchadan iborat toq patsimon murakkab barg',
      'Yorqin qizil, silliq oval shakldagi meva (gipantiy)',
      'Meva ichida mayda qattiq urug‘lar va qichishtiruvchi tukchalar bor',
    ],
    traditionalUses: [
      'An’anaviy ravishda kuz-qish mavsumida vitaminli choy va damlama sifatida umumiy quvvatni saqlash uchun ichilgan.',
      'Quritilgan mevalari xalq amaliyotida keng qo‘llaniladi.',
    ],
    scientificEvidence:
      'Na’matak mevalari askorbin kislota (C vitamini) va polifenollarning boy tabiiy manbai ekanligi isbotlangan. Qaynatish jarayonida C vitamini qisman parchalanishi sababli termik ishlov harorati muhim ahamiyatga ega.',
    activeCompounds: [
      'Askorbin kislota (C vitamini)',
      'Karotenoidlar (likopin, beta-karotin)',
      'Galaktolipidlar va pektinlar',
      'Flavonoidlar va organik kislotalar',
    ],
    safetyPrecautions: [
      'Meva ichidagi mayda tukchalar og‘iz va tomoq shilliq qavatini qichishtirishi mumkin, shuning uchun damlamani dokadan yoki mayda elakdan suzib ichish zarur.',
      'Nordonligi yuqori bo‘lgani uchun tish emaliga ta’sir qilishi mumkin.',
    ],
    lookalikeWarning:
      'Rosa turkumining boshqa turlari bilan o‘xshash; shuningdek zaharli bo‘lishi mumkin bo‘lgan boshqa qizil rezavorli butalar (masalan, qizil marjon / Lonicera turlari yoki ituzum mevalari) bilan adashtirmaslik uchun tikan va patsimon barglarni tekshirish kerak.',
    contraindications: [
      'Oshqozon yarasi, gastritning kuchaygan davri va buyrakda oksalat toshlariga moyillikda ehtiyotkorlik bilan qo‘llaniladi.',
      'Qon ivishiga ta’sir qiluvchi dorilar bilan katta miqdorda iste’mol qilishdan saqlaning.',
    ],
  },
  {
    id: 'valeriana-officinalis',
    accessionCode: 'HS-008',
    uzbekName: 'Dorixona valerianasi',
    latinName: 'Valeriana officinalis L.',
    family: 'Caprifoliaceae',
    partUsed: 'Ildizpoya va ildizlari (Rhizoma cum radicibus Valerianae)',
    plateVariant: 'valerian',
    shortSummary: 'Soyabonsimon mayda pushti-oq to‘pgulli va o‘ziga xos o‘tkir hidli ildizga ega bo‘ychan ko‘p yillik o‘t.',
    botanicalDescription:
      'Dorixona valerianasi — Caprifoliaceae oilasiga mansub, bo‘yi 60–150 sm gacha yetadigan tik poyali ko‘p yillik o‘simlik. Poyasi ichi bo‘sh, bo‘ylama egatli. Barglari qarama-qarshi, toq patsimon qirqilgan. Gullari mayda, och pushti yoki oqish rangda bo‘lib, poya uchida zich qalqonsimon to‘pgul hosil qiladi. Yer ostki qismi qisqa ildizpoya va ko‘p sonli qo‘shimcha ildizlardan iborat.',
    characteristics: [
      'Qarama-qarshi joylashgan toq patsimon qirqilgan barglar',
      'Poya uchida keng qalqonsimon pushti-oq to‘pgul',
      'Quritilgan ildizpoya o‘ziga xos kuchli hidga ega',
      'Ichi bo‘sh, egatli baland poya',
    ],
    traditionalUses: [
      'Xalq tabobatida asrlar davomida kechki tinchlanish va uyquga tayyorgarlik maqsadida ildiz damlamasi sifatida qo‘llanilgan.',
    ],
    scientificEvidence:
      'Klinik sinovlarda valeriana ildizi ekstraktining subyektiv uyqu sifatiga ta’siri bo‘yicha aralash natijalar olingan; ta’siri kuchsiz va asta-sekin namoyon bo‘lishi qayd etilgan. Surunkali uyqusizlikda shifokor ko‘rigi zarur.',
    activeCompounds: [
      'Valeren kislotasi va uning hosilalari',
      'Valepotriatlar (iridoidlar)',
      'Seskviterpenlar va efir moylari',
    ],
    safetyPrecautions: [
      'Diqqatni jamlashni talab qiluvchi ishlar va avtomobil boshqarishdan oldin qo‘llash xavfli bo‘lishi mumkin.',
      'Uzoq muddat uzluksiz ichish va keskin to‘xtatish tavsiya etilmaydi.',
    ],
    lookalikeWarning:
      'Yovvoyi tabiatda Apiaceae oilasiga mansub o‘ta zaharli o‘simliklar (masalan, Cicuta virosa — zaharli suv boligolovi yoki Conium maculatum — dog‘li boligolov) bilan soyabonsimon to‘pguli va patsimon barglari tufayli adashtirish xavfi bor! Mutaxassis ishtirokisiz yovvoyi tabiatdan ildiz kovlab yig‘ish qat’iyan xavfli.',
    contraindications: [
      'Jigar kasalliklarida, homiladorlik va emizish davrida qo‘llash tavsiya etilmaydi.',
      'Alkogol, uyqu dorilari va markaziy asab tizimini susaytiruvchi preparatlar bilan birga qabul qilish taqiqlanadi.',
    ],
  },
];

export const PLANT_FAMILIES = Array.from(
  new Set(MEDICINAL_PLANTS.map((plant) => plant.family))
);
