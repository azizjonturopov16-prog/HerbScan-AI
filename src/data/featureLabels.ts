import type { BotanicalFeatures } from '../types/plant.ts';

export interface FeatureFieldMeta {
  key: keyof BotanicalFeatures;
  label: string;
  options: { value: string; label: string }[];
}

export const BOTANICAL_FEATURE_FIELDS: FeatureFieldMeta[] = [
  {
    key: 'barg_shakli',
    label: 'Barg shakli',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'patsimon_ipcha', label: 'Patsimon ipcha (ingichka bo‘lingan)' },
      { value: 'tuxumsimon_chozinchoq', label: 'Tuxumsimon-cho‘zinchoq' },
      { value: 'oval_mayda', label: 'Mayda oval' },
      { value: 'teskari_tuxumsimon', label: 'Teskari tuxumsimon' },
      { value: 'tor_chiziqsimon', label: 'Tor chiziqsimon' },
      { value: 'yuraksimon_tuxumsimon', label: 'Yuraksimon-tuxumsimon' },
      { value: 'toq_patsimon_murakkab', label: 'Toq patsimon murakkab' },
      { value: 'toq_patsimon_qirqilgan', label: 'Toq patsimon qirqilgan' },
    ],
  },
  {
    key: 'barg_cheti',
    label: 'Barg cheti',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'chuqur_qirqilgan', label: 'Chuqur patsimon qirqilgan' },
      { value: 'otkir_tishli', label: 'O‘tkir arrasimon tishli' },
      { value: 'tekis', label: 'Tekis' },
      { value: 'kungurali_tishli', label: 'Kungurali tishli' },
      { value: 'biroz_qayrilgan', label: 'Biroz qayrilgan' },
    ],
  },
  {
    key: 'barg_rangi',
    label: 'Barg rangi',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'och_yashil', label: 'Och yashil' },
      { value: 'yashil', label: 'O‘rta yashil' },
      { value: 'toq_yashil', label: 'To‘q yashil' },
      { value: 'kumushrang_yashil', label: 'Kumushrang-kulrang yashil' },
    ],
  },
  {
    key: 'gul_rangi',
    label: 'Gul rangi',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'oq_sariq_markazli', label: 'Oq yaproqli, sariq markazli' },
      { value: 'och_binafsha', label: 'Och binafsha' },
      { value: 'yorqin_sariq', label: 'Yorqin sariq' },
      { value: 'toq_sariq_oltin', label: 'To‘q sariq-oltin' },
      { value: 'binafsha', label: 'Binafsha' },
      { value: 'oq_och_sariq', label: 'Oq yoki och sariq' },
      { value: 'pushti_oq', label: 'Pushti-oq' },
      { value: 'och_pushti', label: 'Och pushti' },
      { value: 'gul_yoq', label: 'Rasmda gul ko‘rinmadi' },
    ],
  },
  {
    key: 'gul_shakli',
    label: 'Gul shakli',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'savatcha_romashka', label: 'Konussimon sariq markazli savatcha' },
      { value: 'boshoqsimon_toplam', label: 'Boshoqsimon to‘pgul' },
      { value: 'besh_yaproqli_yulduz', label: '5 yaproqli yulduzsimon gul' },
      { value: 'yirik_kop_qatorli_savatcha', label: 'Yirik ko‘p qatorli savatcha' },
      { value: 'halqasimon_boshoq', label: 'Halqasimon boshoq to‘pgul' },
      { value: 'qoltiq_toplam', label: 'Barg qo‘ltig‘idagi to‘pgul' },
      { value: 'besh_yaproqli_yakka', label: '5 yaproqli yakka gul' },
      { value: 'qalqonsimon_soyabon', label: 'Qalqonsimon soyabon to‘pgul' },
    ],
  },
  {
    key: 'osimlik_boyi',
    label: 'O‘simlik bo‘yi',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'past_15_40_sm', label: 'Past bo‘yli (15–40 sm)' },
      { value: 'orta_30_80_sm', label: 'O‘rta bo‘yli (30–80 sm)' },
      { value: 'baland_60_150_sm', label: 'Baland bo‘yli (60–150 sm)' },
      { value: 'buta_150_300_sm', label: 'Buta (150–300 sm)' },
    ],
  },
  {
    key: 'barg_joylashuvi',
    label: 'Barg joylashuvi',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'navbatma_navbat', label: 'Navbatma-navbat' },
      { value: 'qarama_qarshi', label: 'Qarama-qarshi' },
    ],
  },
  {
    key: 'poya_xususiyatlari',
    label: 'Poya xususiyatlari',
    options: [
      { value: 'aniqlanmadi', label: 'Aniqlanmadi' },
      { value: 'silliq_shoxlangan', label: 'Silliq, shoxlangan o‘tsimon' },
      { value: 'tort_qirrali', label: 'To‘rt qirrali' },
      { value: 'ikki_qovurgali_silindr', label: 'Ikki qovurg‘ali silindrsimon' },
      { value: 'tukli_yopishqoq', label: 'Mayda tukli, biroz yopishqoq' },
      { value: 'yogochlashgan_buta', label: 'Pastki qismi yog‘ochlashgan' },
      { value: 'tikanli_buta', label: 'Ilgaksimon tikanli buta' },
      { value: 'ichi_bosh_egatli', label: 'Ichi bo‘sh, bo‘ylama egatli' },
    ],
  },
];

export function getFeatureOptionLabel(key: keyof BotanicalFeatures, value: string): string {
  const field = BOTANICAL_FEATURE_FIELDS.find((f) => f.key === key);
  const found = field?.options.find((opt) => opt.value === value);
  return found ? found.label : value;
}
