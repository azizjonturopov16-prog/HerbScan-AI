import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  FlaskConical,
  HelpCircle,
  Leaf,
  Loader2,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import {
  BOTANICAL_FEATURE_FIELDS,
  getFeatureOptionLabel,
} from '../data/featureLabels.ts';
import { MEDICINAL_PLANTS } from '../data/plants.ts';
import type {
  BotanicalFeatures,
  MedicinalPlant,
  PlantIdentificationResult,
  RandomForestModelInfo,
  RandomForestPrediction,
} from '../types/plant.ts';

interface ScannerPageProps {
  onSelectPlant: (plant: MedicinalPlant) => void;
}

interface PreparedImage {
  previewUrl: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

const SAMPLE_SPECIMENS = [
  {
    label: 'Moychechak namunasi',
    url: '/src/assets/images/plant_chamomile_1797011748124.jpg',
    fileName: 'moychechak-namuna.jpg',
  },
  {
    label: 'Dalachoy namunasi',
    url: '/src/assets/images/plant_st_johns_wort_1797011749368.jpg',
    fileName: 'dalachoy-namuna.jpg',
  },
];

const INITIAL_MANUAL_FEATURES: BotanicalFeatures = {
  barg_shakli: 'patsimon_ipcha',
  barg_cheti: 'chuqur_qirqilgan',
  barg_rangi: 'och_yashil',
  gul_rangi: 'oq_sariq_markazli',
  gul_shakli: 'savatcha_romashka',
  osimlik_boyi: 'past_15_40_sm',
  barg_joylashuvi: 'navbatma_navbat',
  poya_xususiyatlari: 'silliq_shoxlangan',
};

async function prepareImageFromBlob(blob: Blob, fileName: string): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Rasmni yuklab bo‘lmadi.'));
      el.src = objectUrl;
    });

    const maxDim = 1500;
    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Rasmni qayta ishlash imkoni bo‘lmadi.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const outputMime = blob.type === 'image/png' && blob.size < 2_500_000 ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(outputMime, 0.88);
    const commaIdx = dataUrl.indexOf(',');
    const base64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;

    return {
      previewUrl: dataUrl,
      base64,
      mimeType: outputMime,
      fileName,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function ScannerPage({ onSelectPlant }: ScannerPageProps) {
  const [image, setImage] = useState<PreparedImage | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PlantIdentificationResult | null>(null);

  // Random Forest model info & manual feature tester state
  const [modelInfo, setModelInfo] = useState<RandomForestModelInfo | null>(null);
  const [manualFeatures, setManualFeatures] = useState<BotanicalFeatures>(INITIAL_MANUAL_FEATURES);
  const [manualPredicting, setManualPredicting] = useState(false);
  const [manualPrediction, setManualPrediction] = useState<RandomForestPrediction | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    fetch('/api/ml/model-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { model_info?: RandomForestModelInfo } | null) => {
        if (data?.model_info) {
          setModelInfo(data.model_info);
        }
      })
      .catch(() => {
        // Non-blocking metadata load
      });
  }, []);

  useEffect(() => {
    if (!isAnalyzing) {
      setAnalysisStep(0);
      return;
    }
    const timer1 = window.setTimeout(() => setAnalysisStep(1), 1100);
    const timer2 = window.setTimeout(() => setAnalysisStep(2), 2400);
    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [isAnalyzing]);

  useEffect(() => {
    if (isCameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {
        setCameraError('Kamera oqimini ishga tushirib bo‘lmadi.');
      });
    }
  }, [isCameraOpen]);

  const handleFile = async (file: File) => {
    setErrorMessage(null);
    setCameraError(null);

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Iltimos, faqat rasm faylini (JPEG, PNG, WEBP) tanlang.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Tanlangan fayl hajmi juda katta. 15 MB dan kichik rasm yuklang.');
      return;
    }

    try {
      stopCamera();
      const prepared = await prepareImageFromBlob(file, file.name);
      setImage(prepared);
      setResult(null);
    } catch {
      setErrorMessage('Rasmni o‘qishda xatolik yuz berdi. Boshqa rasm tanlang.');
    }
  };

  const handleOpenCamera = async () => {
    setCameraError(null);
    setErrorMessage(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Ushbu brauzer yoki qurilma kamera funksiyasini qo‘llab-quvvatlamaydi.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch {
      setCameraError(
        'Kameraga ruxsat berilmadi yoki kamera topilmadi. Brauzer sozlamalaridan ruxsat bering yoki rasm yuklang.'
      );
    }
  };

  const handleCaptureFrame = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Kamera tasviri hali tayyor emas. Bir soniya kuting.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9)
    );
    if (!blob) {
      setCameraError('Suratga olishda xatolik yuz berdi.');
      return;
    }

    stopCamera();
    const prepared = await prepareImageFromBlob(blob, 'kamera-surati.jpg');
    setImage(prepared);
    setResult(null);
  };

  const handleLoadSample = async (sampleUrl: string, fileName: string) => {
    setErrorMessage(null);
    setCameraError(null);
    stopCamera();
    try {
      const res = await fetch(sampleUrl);
      if (!res.ok) {
        throw new Error('Namuna yuklanmadi');
      }
      const blob = await res.blob();
      const prepared = await prepareImageFromBlob(blob, fileName);
      setImage(prepared);
      setResult(null);
    } catch {
      setErrorMessage('Namuna rasmni yuklab bo‘lmadi.');
    }
  };

  const handleAnalyze = async () => {
    if (!image || isAnalyzing) {
      return;
    }
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: image.base64,
          mimeType: image.mimeType,
        }),
      });

      const data = (await response.json()) as {
        result?: PlantIdentificationResult;
        error?: string;
      };

      if (!response.ok || !data.result) {
        setErrorMessage(
          data.error || 'Tahlil jarayonida xatolik yuz berdi. Iltimos, qaytadan urinib ko‘ring.'
        );
        return;
      }

      setResult(data.result);
    } catch {
      setErrorMessage('Server bilan bog‘lanishda xatolik yuz berdi. Internet aloqasini tekshiring.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleManualPredict = async () => {
    setManualPredicting(true);
    setManualError(null);
    try {
      const res = await fetch('/api/ml/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualFeatures),
      });
      const data = (await res.json()) as RandomForestPrediction & { error?: string };
      if (!res.ok) {
        setManualError(data.error || 'Random Forest klassifikatsiyasida xatolik yuz berdi.');
        return;
      }
      setManualPrediction(data);
    } catch {
      setManualError('Random Forest API bilan bog‘lanib bo‘lmadi.');
    } finally {
      setManualPredicting(false);
    }
  };

  const handleReset = () => {
    stopCamera();
    setImage(null);
    setResult(null);
    setErrorMessage(null);
    setCameraError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const matchedCatalogPlant = result?.matchedCatalogId
    ? MEDICINAL_PLANTS.find((p) => p.id === result.matchedCatalogId) ?? null
    : null;

  const stepMessages = [
    'Rasm sifati va morfologik belgilar ajratilmoqda...',
    'Gemini Vision tahlili bajarilmoqda...',
    'Random Forest klassifikatori bilan solishtirilmoqda...',
  ];

  const confidenceLabelMap: Record<PlantIdentificationResult['confidenceLevel'], string> = {
    yuqori: 'Yuqori ishonchlilik',
    'o‘rtacha': 'O‘rtacha ishonchlilik',
    past: 'Past ishonchlilik',
    aniqlanmadi: 'Aniqlanmadi',
  };

  const consensusUncertain =
    result?.consensusStatus === 'disagreement' ||
    result?.consensusStatus === 'insufficient_input' ||
    result?.consensusStatus === 'low_confidence' ||
    result?.consensusStatus === 'ml_unavailable';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#D4DED0] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#3E6655]">
          Gibrid tahlil · Gemini Vision va Random Forest
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#142119] sm:text-4xl">
          O‘simlikni rasm orqali aniqlash
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#516157]">
          O‘simlikning aniq suratini yuklang yoki kameradan suratga oling. Gemini Vision rasmdan
          botanik belgilarni ajratib oladi va Python scikit-learn Random Forest modeli bilan
          birgalikda tekshiradi.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Upload / Camera / Preview */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#D4DED0] bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-4 py-2 text-sm font-medium text-[#142119] whitespace-nowrap transition-colors hover:border-[#174435] hover:bg-[#EFF3EC]"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Rasm yuklash</span>
              </button>

              <button
                type="button"
                onClick={isCameraOpen ? stopCamera : handleOpenCamera}
                className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isCameraOpen
                    ? 'border-[#8A4B08] bg-[#FDF7EC] text-[#8A4B08]'
                    : 'border-[#D4DED0] bg-[#F8F7F2] text-[#142119] hover:border-[#174435] hover:bg-[#EFF3EC]'
                }`}
              >
                {isCameraOpen ? (
                  <>
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Kamerani yopish</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Kamera orqali olish</span>
                  </>
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  void handleFile(file);
                }
              }}
            />

            {cameraError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5C99B] bg-[#FDF7EC] p-3.5 text-xs leading-relaxed text-[#8A4B08]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cameraError}</span>
              </div>
            )}

            {/* Camera Live View */}
            {isCameraOpen && (
              <div className="mt-4 overflow-hidden rounded-lg border border-[#D4DED0] bg-[#142119]">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex items-center justify-between bg-[#142119] px-4 py-3">
                  <span className="text-xs text-[#D4DED0]">
                    O‘simlik bargi yoki gulini markazga keltiring
                  </span>
                  <button
                    type="button"
                    onClick={handleCaptureFrame}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#142119] whitespace-nowrap hover:bg-[#EFF3EC]"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Suratga olish</span>
                  </button>
                </div>
              </div>
            )}

            {/* Image Preview or Dropzone */}
            {!isCameraOpen && image && (
              <div className="mt-4">
                <div className="relative overflow-hidden rounded-lg border border-[#D4DED0] bg-[#F4F2EA]">
                  <img
                    src={image.previewUrl}
                    alt="Tahlil uchun tanlangan o‘simlik surati"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#142119]/60 px-6 text-center text-white backdrop-blur-[2px]">
                      <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
                      <p className="mt-3 text-sm font-medium">{stepMessages[analysisStep]}</p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#516157]">
                  <span className="truncate">{image.fileName}</span>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1 font-medium text-[#174435] hover:underline whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Boshqa rasm tanlash</span>
                  </button>
                </div>
              </div>
            )}

            {!isCameraOpen && !image && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    void handleFile(file);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors ${
                  isDragging
                    ? 'border-[#174435] bg-[#EFF3EC]'
                    : 'border-[#B8C7B2] bg-[#F8F7F2] hover:border-[#174435] hover:bg-[#EFF3EC]/60'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4DED0] bg-white text-[#174435]">
                  <Leaf className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#142119]">
                  Rasmni bu yerga tashlang yoki tanlash uchun bosing
                </p>
                <p className="mt-1 text-xs text-[#516157]">
                  JPEG, PNG yoki WEBP formatlari · maksimal 8 MB
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!image || isAnalyzing}
              className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#174435] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#103327] disabled:cursor-not-allowed disabled:bg-[#A6B8AD]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Tahlil qilinmoqda...</span>
                </>
              ) : (
                <>
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  <span>O‘simlikni tahlil qilish</span>
                </>
              )}
            </button>

            {/* Quick demo sample buttons */}
            <div className="mt-5 border-t border-[#D4DED0] pt-4">
              <p className="text-xs text-[#516157]">
                Tezkor sinov uchun tayyor gerbariy namunalaridan foydalaning:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SAMPLE_SPECIMENS.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => void handleLoadSample(sample.url, sample.fileName)}
                    className="rounded-md border border-[#D4DED0] bg-[#F8F7F2] px-3 py-1.5 text-xs font-medium text-[#174435] transition-colors hover:border-[#174435] hover:bg-[#EFF3EC] disabled:opacity-50"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#D4DED0] bg-[#EFF3EC]/60 p-5">
            <h2 className="text-sm font-semibold text-[#142119]">
              Aniqroq natija olish uchun maslahatlar
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#516157]">
              <li>1. O‘simlikni kunduzgi tabiiy yorug‘likda va yaqin masofadan suratga oling.</li>
              <li>2. Kadra barg tuzilishi, poya va iloji bo‘lsa gul qismlari aniq tushsin.</li>
              <li>3. Bir kadrda faqat bitta o‘simlik turini ko‘rsating, fon ortiqcha chalg‘itmasin.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Identification Results & AI Pipeline */}
        <div className="space-y-6 lg:col-span-7">
          {!result && !isAnalyzing && (
            <div className="rounded-xl border border-[#D4DED0] bg-white p-8 sm:p-10">
              <p className="text-xs font-medium tracking-wide text-[#3E6655]">Natija oynasi</p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#142119]">
                Ikki bosqichli AI va ML tahlili shu yerda ko‘rinadi
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#516157]">
                Chap tomondan o‘simlik rasmini tanlang va{' '}
                <span className="font-medium text-[#142119]">«O‘simlikni tahlil qilish»</span>{' '}
                tugmasini bosing. Tizim bir vaqtning o‘zida Gemini Vision va scikit-learn Random
                Forest modelini ishga tushiradi.
              </p>

              <div className="mt-6 grid gap-4 border-t border-[#D4DED0] pt-6 sm:grid-cols-2">
                <div className="text-sm">
                  <p className="font-medium text-[#142119]">01. Gemini Vision tahlili</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#516157]">
                    Rasmdan 8 ta morfologik belgini ajratib oladi va vizual turni baholaydi.
                  </p>
                </div>
                <div className="text-sm">
                  <p className="font-medium text-[#142119]">02. Random Forest klassifikatsiyasi</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#516157]">
                    Ajratilgan belgilar asosida Python modelida sinf ehtimolliklarini hisoblaydi.
                  </p>
                </div>
                <div className="text-sm">
                  <p className="font-medium text-[#142119]">03. Yakuniy natija tekshiruvi</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#516157]">
                    Agar ikki model fikri farq qilsa yoki belgilar kam bo‘lsa, noaniqlik
                    ogohlantirishi chiqariladi.
                  </p>
                </div>
                <div className="text-sm">
                  <p className="font-medium text-[#142119]">Xavfsizlik va botanik ma’lumot</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#516157]">
                    Faol moddalar, an’anaviy qo‘llanilish va toksik o‘xshash turlar ogohlantirishi.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="rounded-xl border border-[#D4DED0] bg-white p-8 sm:p-10">
              <div className="flex items-center gap-3 text-[#174435]">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span className="text-sm font-semibold">{stepMessages[analysisStep]}</span>
              </div>
              <div className="mt-6 space-y-4">
                <div className="h-7 w-2/3 animate-pulse rounded bg-[#EFF3EC]" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-[#EFF3EC]" />
                <div className="mt-6 space-y-2">
                  <div className="h-4 w-full animate-pulse rounded bg-[#EFF3EC]" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-[#EFF3EC]" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-[#EFF3EC]" />
                </div>
              </div>
            </div>
          )}

          {/* Section: "AI tahlil jarayoni" (shown whenever analysis completes) */}
          {result && !isAnalyzing && (
            <section
              aria-labelledby="ai-pipeline-heading"
              className="rounded-xl border border-[#D4DED0] bg-white p-6 sm:p-7"
            >
              <div className="border-b border-[#D4DED0] pb-4">
                <p className="text-xs font-medium text-[#3E6655]">Shaffof qaror zanjiri</p>
                <h2 id="ai-pipeline-heading" className="mt-1 font-serif text-2xl font-medium text-[#142119]">
                  AI tahlil jarayoni
                </h2>
              </div>

              <div className="mt-5 space-y-6">
                {/* Step 1: Gemini Vision tahlili */}
                <div className="rounded-lg border border-[#D4DED0] bg-[#F8F7F2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#142119]">
                      01. Gemini Vision tahlili
                    </h3>
                    <span className="text-xs font-medium text-[#3E6655]">
                      {result.identified ? result.uzbekName : 'Aniqlanmadi'}
                      {typeof result.confidencePercent === 'number' && result.identified && (
                        <span className="ml-1 font-mono tabular-nums">
                          ({result.confidencePercent}%)
                        </span>
                      )}
                    </span>
                  </div>

                  {result.extractedFeatures && (
                    <div className="mt-3">
                      <p className="text-xs text-[#516157]">
                        Rasmdan kuzatilgan morfologik xususiyatlar:
                      </p>
                      <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        {BOTANICAL_FEATURE_FIELDS.map((field) => {
                          const rawVal = result.extractedFeatures?.[field.key] ?? 'aniqlanmadi';
                          return (
                            <div
                              key={field.key}
                              className="flex items-baseline justify-between gap-2 rounded border border-[#D4DED0] bg-white px-3 py-1.5 text-xs"
                            >
                              <dt className="text-[#516157]">{field.label}</dt>
                              <dd className="text-right font-medium text-[#142119]">
                                {getFeatureOptionLabel(field.key, rawVal)}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                    </div>
                  )}
                </div>

                {/* Step 2: Random Forest klassifikatsiyasi */}
                <div className="rounded-lg border border-[#D4DED0] bg-[#F8F7F2] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#142119]">
                      02. Random Forest klassifikatsiyasi
                    </h3>
                    {result.randomForest && (
                      <span className="font-mono text-xs text-[#516157] tabular-nums">
                        {result.randomForest.known_feature_count} / 8 belgi
                      </span>
                    )}
                  </div>

                  {!result.randomForest && (
                    <p className="mt-2 text-xs text-[#8A4B08]">
                      Random Forest klassifikatsiya xizmati bilan bog‘lanib bo‘lmadi.
                    </p>
                  )}

                  {result.randomForest && result.randomForest.insufficient_input && (
                    <p className="mt-2 text-xs leading-relaxed text-[#8A4B08]">
                      {result.randomForest.warning}
                    </p>
                  )}

                  {result.randomForest &&
                    !result.randomForest.insufficient_input &&
                    result.randomForest.predicted_class && (
                      <div className="mt-3 space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-[#142119]">
                              Bashorat qilingan sinf:{' '}
                              <span className="text-[#174435]">
                                {result.randomForest.predicted_class.uzbek_name}
                              </span>
                            </p>
                            <p className="font-serif text-xs italic text-[#3E6655]">
                              {result.randomForest.predicted_class.latin_name}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-semibold text-[#174435] tabular-nums">
                            {(result.randomForest.top_probability * 100).toFixed(1)}%
                          </span>
                        </div>

                        <div className="space-y-2">
                          {result.randomForest.probabilities.slice(0, 4).map((item) => {
                            const pct = Math.round(item.probability * 1000) / 10;
                            return (
                              <div key={item.id} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-[#142119]">{item.uzbek_name}</span>
                                  <span className="font-mono text-[#516157] tabular-nums">
                                    {pct.toFixed(1)}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE4D7]">
                                  <div
                                    className="h-full rounded-full bg-[#174435]"
                                    style={{ width: `${Math.max(2, pct)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <p className="border-t border-[#D4DED0] pt-2.5 text-[11px] leading-relaxed text-[#516157]">
                          Eslatma: Ushbu foizlar Random Forest modelining o‘quv to‘plamidagi
                          statistik ehtimollik ko‘rsatkichidir — bu tasdiqlangan ilmiy yoki klinik
                          aniqlikni anglatmaydi.
                        </p>
                      </div>
                    )}
                </div>

                {/* Step 3: Yakuniy natija */}
                <div
                  className={`rounded-lg border p-4 sm:p-5 ${
                    result.consensusStatus === 'agreed'
                      ? 'border-[#B8D1BE] bg-[#EFF3EC]'
                      : 'border-[#E5C99B] bg-[#FDF7EC]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {result.consensusStatus === 'agreed' ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#174435]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8A4B08]"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <h3 className="text-sm font-semibold text-[#142119]">03. Yakuniy natija</h3>
                      {result.consensusStatus === 'agreed' ? (
                        <p className="mt-1 text-xs leading-relaxed text-[#142119]">
                          Gemini Vision va Random Forest klassifikatori{' '}
                          <span className="font-semibold">{result.uzbekName}</span> turi bo‘yicha
                          bir xil xulosaga keldi. Shunga qaramay, yakuniy tasdiq uchun botanik
                          xususiyatlarni sinchiklab tekshiring.
                        </p>
                      ) : (
                        <p className="mt-1 text-xs leading-relaxed text-[#514231]">
                          {result.consensusWarning ||
                            'Modellar o‘rtasida to‘liq moslik tasdiqlanmadi yoki ma’lumotlar yetarli emas. Natija noaniq deb hisoblanadi.'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Unidentified Fallback Card */}
          {result && !isAnalyzing && !result.identified && (
            <div className="rounded-xl border border-[#E5C99B] bg-white p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-1 h-6 w-6 shrink-0 text-[#8A4B08]" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#142119]">
                    O‘simlikni aniq aniqlash imkoni bo‘lmadi
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#516157]">
                    {result.uncertaintyReason ||
                      'Yuborilgan suratda o‘simlik turini ishonchli darajada tasdiqlash uchun yetarli botanik belgilar ko‘rinmadi.'}
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-[#E5C99B] bg-[#FDF7EC] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8A4B08]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Muhim xavfsizlik ogohlantirishi</span>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#514231]">
                  <li>
                    • Aniq identifikatsiya qilinmagan o‘simlikni hech qachon iste’mol qilmang va
                    damlama tayyorlamang.
                  </li>
                  <li>
                    • Ko‘plab dorivor o‘simliklar zaharli turlarga tashqi ko‘rinishidan juda o‘xshash
                    bo‘lishi mumkin.
                  </li>
                  <li>
                    • O‘simlik turini aniqlashda shubha bo‘lsa, malakali botanik yoki sog‘liqni
                    saqlash mutaxassisiga murojaat qiling.
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#174435] px-4 py-2 text-sm font-medium text-white hover:bg-[#103327]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Yangi rasm bilan sinab ko‘rish</span>
                </button>
              </div>
            </div>
          )}

          {/* Identified Plant Details Card */}
          {result && !isAnalyzing && result.identified && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#D4DED0] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D4DED0] pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#516157]">
                      {result.family && <span>Oila: {result.family}</span>}
                      {result.family && result.confidenceLevel !== 'aniqlanmadi' && (
                        <span aria-hidden="true">·</span>
                      )}
                      {result.confidenceLevel !== 'aniqlanmadi' && (
                        <span className="font-medium text-[#174435]">
                          {confidenceLabelMap[result.confidenceLevel]}
                          {typeof result.confidencePercent === 'number' && (
                            <span className="ml-1 font-mono tabular-nums">
                              ({result.confidencePercent}%)
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-serif text-3xl font-medium text-[#142119]">
                      {result.uzbekName}
                    </h2>
                    {result.latinName && (
                      <p className="mt-1 font-serif text-lg italic text-[#3E6655]">
                        {result.latinName}
                      </p>
                    )}
                  </div>

                  {matchedCatalogPlant && (
                    <button
                      type="button"
                      onClick={() => onSelectPlant(matchedCatalogPlant)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#174435] bg-[#EFF3EC] px-3.5 py-2 text-xs font-semibold text-[#174435] whitespace-nowrap shrink-0 transition-colors hover:bg-[#174435] hover:text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Katalog sahifasi</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {consensusUncertain && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5C99B] bg-[#FDF7EC] p-3.5 text-xs leading-relaxed text-[#8A4B08]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {result.consensusWarning ||
                        'Ishonchlilik darajasi past yoki modellar mos kelmadi. Natijani yakuniy deb qabul qilmang — mutaxassis botanik bilan tekshiring.'}
                    </span>
                  </div>
                )}

                <div className="mt-5">
                  <h3 className="text-sm font-semibold text-[#142119]">Botanik tavsif</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#516157]">
                    {result.botanicalDescription}
                  </p>
                </div>

                {result.characteristics.length > 0 && (
                  <div className="mt-6 border-t border-[#D4DED0] pt-5">
                    <h3 className="text-sm font-semibold text-[#142119]">
                      Asosiy botanik belgilar
                    </h3>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {result.characteristics.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[#516157]"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174435]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Traditional Uses vs Scientific Evidence */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
                  <p className="text-xs font-medium text-[#516157]">Xalq tabobati tarixi</p>
                  <h3 className="mt-1 font-serif text-lg font-medium text-[#142119]">
                    An’anaviy qo‘llanilishi
                  </h3>
                  {result.traditionalUses.length > 0 ? (
                    <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#516157]">
                      {result.traditionalUses.map((use, idx) => (
                        <li key={idx}>• {use}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-[#516157]">
                      An’anaviy qo‘llanilishi haqida tasdiqlangan ma’lumot kiritilmagan.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#D4DED0] bg-[#EFF3EC]/60 p-6">
                  <p className="text-xs font-medium text-[#3E6655]">Farmakognoziya va tadqiqotlar</p>
                  <h3 className="mt-1 font-serif text-lg font-medium text-[#142119]">
                    Ilmiy dalillar darajasi
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-[#516157]">
                    {result.scientificEvidence}
                  </p>
                </div>
              </div>

              {/* Verified Active Compounds */}
              <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
                <h3 className="text-sm font-semibold text-[#142119]">
                  Tasdiqlangan faol moddalar
                </h3>
                {result.activeCompoundsVerified && result.activeCompounds.length > 0 ? (
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {result.activeCompounds.map((compound, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3.5 py-2 text-xs font-medium text-[#142119]"
                      >
                        {compound}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-[#516157]">
                    Ushbu namuna bo‘yicha tasdiqlangan faol moddalar ro‘yxati ishonchli darajada
                    tasdiqlanmadi.
                  </p>
                )}
              </div>

              {/* Safety Precautions, Lookalike Warning & Contraindications */}
              <div className="rounded-xl border border-[#E5C99B] bg-[#FDF7EC] p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8A4B08]">
                  <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Xavfsizlik choralari va qarshi ko‘rsatmalar</span>
                </div>

                {result.lookalikeWarning && (
                  <div className="mt-4 rounded-lg border border-[#E5C99B] bg-white/80 p-4">
                    <p className="text-xs font-semibold text-[#8A4B08]">
                      O‘xshash va zaharli turlar ogohlantirishi
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#514231]">
                      {result.lookalikeWarning}
                    </p>
                  </div>
                )}

                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#142119]">Xavfsizlik choralari</p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#514231]">
                      {result.safetyPrecautions.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#142119]">
                      Nojo‘ya ta’sirlar va qarshi ko‘rsatmalar
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#514231]">
                      {result.contraindications.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-5 border-t border-[#E5C99B] pt-4 text-[11px] leading-relaxed text-[#6B4E2E]">
                  Eslatma: HerbScan AI natijalari faqat ma’rifiy maqsadda beriladi. O‘simliklarni
                  mustaqil ravishda davolanish uchun ishlatishdan yoki belgilangan dori vositalarini
                  almashtirishdan oldin shifokor bilan maslahatlashing.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section: "Mashinali o‘qitish modeli" + Interactive Structured Feature Classifier */}
      <section
        aria-labelledby="ml-model-heading"
        className="mt-14 border-t border-[#D4DED0] pt-12"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#3E6655]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>Python · scikit-learn · FastAPI</span>
              </div>
              <h2 id="ml-model-heading" className="mt-2 font-serif text-2xl font-medium text-[#142119]">
                Mashinali o‘qitish modeli
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#516157]">
                <span className="font-semibold text-[#142119]">Random Forest</span> (Tasodifiy
                o‘rmon) — bu ko‘plab mustaqil qaror daraxtlarini birlashtiruvchi klassifikatsiya
                algoritmi. Har bir daraxt o‘simlikning 8 ta botanik belgisini (barg shakli, cheti,
                rangi, gul tuzilishi, poya va bo‘y ko‘rsatkichlari) tahlil qilib ovoz beradi va
                yakuniy ehtimollik taqsimoti hisoblanadi.
              </p>

              {modelInfo && (
                <dl className="mt-5 divide-y divide-[#D4DED0] border-t border-[#D4DED0] text-xs">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#516157]">Algoritm</dt>
                    <dd className="font-mono font-medium text-[#142119]">{modelInfo.algorithm}</dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#516157]">Daraxtlar soni (n_estimators)</dt>
                    <dd className="font-mono font-medium text-[#142119] tabular-nums">
                      {modelInfo.n_estimators}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#516157]">O‘quv to‘plami hajmi</dt>
                    <dd className="font-mono font-medium text-[#142119] tabular-nums">
                      {modelInfo.dataset_rows} ta namuna ({modelInfo.classes.length} ta sinf)
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#516157]">Test / 5-qavatli CV aniqligi</dt>
                    <dd className="font-mono font-medium text-[#174435] tabular-nums">
                      {Math.round(modelInfo.test_accuracy * 100)}% /{' '}
                      {Math.round(modelInfo.cv_accuracy_mean * 100)}%
                    </dd>
                  </div>
                </dl>
              )}

              <p className="mt-4 rounded-lg border border-[#D4DED0] bg-[#EFF3EC]/60 p-3 text-[11px] leading-relaxed text-[#516157]">
                Ilmiy eslatma: Modelning test aniqligi faqat 8 ta o‘simlik turining tuzilgan
                morfologik jadvaliga tegishli. Model chiqargan bashorat ehtimolligi ilmiy botanik
                ekspertiza o‘rnini bosmaydi.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4DED0] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#3E6655]">
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span>To‘g‘ridan-to‘g‘ri ML API sinovi</span>
                  </div>
                  <h3 className="mt-1 font-serif text-xl font-medium text-[#142119]">
                    Botanik belgilar asosida Random Forest sinovi
                  </h3>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {BOTANICAL_FEATURE_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label
                      htmlFor={`manual-${field.key}`}
                      className="block text-xs font-medium text-[#516157]"
                    >
                      {field.label}
                    </label>
                    <select
                      id={`manual-${field.key}`}
                      value={manualFeatures[field.key]}
                      onChange={(e) =>
                        setManualFeatures((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3 text-xs font-medium text-[#142119] focus:border-[#174435] focus:outline-none"
                    >
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleManualPredict}
                  disabled={manualPredicting}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#174435] px-5 py-2 text-xs font-medium text-white hover:bg-[#103327] disabled:opacity-60"
                >
                  {manualPredicting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Hisoblanmoqda...</span>
                    </>
                  ) : (
                    <span>Random Forest orqali aniqlash</span>
                  )}
                </button>
              </div>

              {manualError && (
                <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                  {manualError}
                </div>
              )}

              {manualPrediction && (
                <div className="mt-5 rounded-lg border border-[#D4DED0] bg-[#F8F7F2] p-4">
                  {manualPrediction.insufficient_input ? (
                    <div className="flex items-start gap-2 text-xs text-[#8A4B08]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{manualPrediction.warning}</span>
                    </div>
                  ) : (
                    manualPrediction.predicted_class && (
                      <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[#142119]">
                              {manualPrediction.predicted_class.uzbek_name}
                            </p>
                            <p className="font-serif text-xs italic text-[#3E6655]">
                              {manualPrediction.predicted_class.latin_name}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-semibold text-[#174435] tabular-nums">
                            {(manualPrediction.top_probability * 100).toFixed(1)}%
                          </span>
                        </div>

                        {manualPrediction.warning && (
                          <p className="mt-2 text-xs text-[#8A4B08]">{manualPrediction.warning}</p>
                        )}

                        <div className="mt-3 space-y-1.5">
                          {manualPrediction.probabilities.slice(0, 3).map((item) => {
                            const pct = Math.round(item.probability * 1000) / 10;
                            return (
                              <div key={item.id} className="flex items-center gap-3 text-xs">
                                <span className="w-40 truncate text-[#142119]">
                                  {item.uzbek_name}
                                </span>
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#DCE4D7]">
                                  <div
                                    className="h-full rounded-full bg-[#174435]"
                                    style={{ width: `${Math.max(2, pct)}%` }}
                                  />
                                </div>
                                <span className="w-12 text-right font-mono text-[#516157] tabular-nums">
                                  {pct.toFixed(1)}%
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
