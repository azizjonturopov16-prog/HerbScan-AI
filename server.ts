import 'dotenv/config';
import { spawn, type ChildProcess } from 'child_process';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { getExportedModelInfo, predictWithExportedForest } from './ml/forestFallback.ts';
import { MEDICINAL_PLANTS } from './src/data/plants.ts';
import type {
  BotanicalFeatures,
  ConsensusStatus,
  PlantIdentificationResult,
  RandomForestPrediction,
} from './src/types/plant.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ML_SERVICE_HOST = '127.0.0.1';
const ML_SERVICE_PORT = 8001;
const ML_SERVICE_URL = `http://${ML_SERVICE_HOST}:${ML_SERVICE_PORT}`;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB decoded limit

let mlProcess: ChildProcess | null = null;
let mlPythonUnsupported = false;
let mlStartPromise: Promise<boolean> | null = null;

async function isMlHealthy(): Promise<boolean> {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/health`, {
      signal: AbortSignal.timeout(800),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureMlServiceStarted(): Promise<boolean> {
  if (await isMlHealthy()) {
    return true;
  }
  if (mlPythonUnsupported) {
    return false;
  }
  if (mlStartPromise) {
    return mlStartPromise;
  }

  mlStartPromise = (async () => {
    try {
      if (!mlProcess || mlProcess.killed) {
        let exitedEarly = false;
        mlProcess = spawn(
          'python3',
          [
            '-m',
            'uvicorn',
            'ml.api:app',
            '--host',
            ML_SERVICE_HOST,
            '--port',
            String(ML_SERVICE_PORT),
            '--log-level',
            'warning',
          ],
          {
            cwd: __dirname,
            shell: false,
            stdio: ['ignore', 'pipe', 'pipe'],
          }
        );

        mlProcess.on('error', (err) => {
          console.warn(`[ML] Python spawn unavailable (${err.message}); using exported forest.`);
          mlPythonUnsupported = true;
          exitedEarly = true;
          mlProcess = null;
        });

        mlProcess.stdout?.on('data', (chunk) => {
          const msg = String(chunk).trim();
          if (msg) console.log(`[ML] ${msg}`);
        });
        mlProcess.stderr?.on('data', (chunk) => {
          const msg = String(chunk).trim();
          if (msg) console.error(`[ML] ${msg}`);
        });
        mlProcess.on('exit', (code) => {
          if (code !== 0) {
            mlPythonUnsupported = true;
          }
          exitedEarly = true;
          mlProcess = null;
        });

        for (let i = 0; i < 24; i++) {
          if (exitedEarly || mlPythonUnsupported) {
            return false;
          }
          if (await isMlHealthy()) {
            return true;
          }
          await new Promise((r) => setTimeout(r, 200));
        }
      }
      return await isMlHealthy();
    } finally {
      mlStartPromise = null;
    }
  })();

  return mlStartPromise;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CATALOG_REFERENCE = MEDICINAL_PLANTS.map((p) => ({
  id: p.id,
  uzbekName: p.uzbekName,
  latinName: p.latinName,
  family: p.family,
}));

const SYSTEM_INSTRUCTION = `Siz HerbScan AI — akademik botanika va farmakognoziya bo'yicha mutaxassis sun'iy intellekt tizimisiz.
Vazifangiz: foydalanuvchi yuklagan rasmni diqqat bilan tahlil qilib, o'simlikni iloji boricha aniq va halol identifikatsiya qilish, rasmda ko'ringan 8 ta morfologik xususiyatni ajratib olish hamda faqat o'quv-ma'rifiy maqsadda botanik ma'lumot berish.

QAT'IY ILMIY VA XAVFSIZLIK QOIDALARI:
1. Til: Barcha tushuntirish va maydonlar o'zbek tilining lotin yozuvida (O'zbek lotin alifbosida) yozilishi shart. Ilmiy botanik nomlar va oila nomlari klassik lotin shaklida qoladi.
2. Halollik va noaniqlik: Agar rasm xira, qorong'i, juda uzoqdan olingan bo'lsa, rasmda o'simlik bo'lmasa, faqat maydalangan kukun/choy ko'rinsa yoki morfologik belgilar tur darajasida ishonchli aniqlash uchun yetarli bo'lmasa, "identified" maydonini false qiling, "uzbekName" ni aynan "O‘simlikni aniq aniqlash imkoni bo‘lmadi" deb yozing, "confidenceLevel" ni "aniqlanmadi" deb belgilang va hech qachon o'simlik nomini o'ylab topmang!
3. Tibbiy cheklovlar:
   - Hech qachon kasalliklarga tashxis qo'ymang va davolash sxemasini yozmang.
   - Hech qachon biror o'simlik kasallikni "davolaydi" yoki "shifo beradi" deb da'vo qilmang.
   - Shifokor buyurgan dorilarni o'simlik bilan almashtirishni hech qachon tavsiya qilmang.
   - An'anaviy xalq tabobatida qo'llanilishi ("traditionalUses") va ilmiy-klinik dalillar ("scientificEvidence") o'rtasidagi farqni aniq ajratib bering.
   - Zaharli yoki xavfli o'xshash turlar haqida ("lookalikeWarning") albatta ogohlantiring.
   - Noaniq holatlarda noma'lum o'simlikni iste'mol qilmaslikni va malakali botanik yoki shifokorga murojaat qilishni ta'kidlang.
4. Faol moddalar: "activeCompounds" ro'yxatida faqat ushbu tur uchun ilmiy adabiyotlarda tasdiqlangan moddalarni keltiring; agar ishonchingiz komil bo'lmasa yoki o'simlik aniqlanmasa, ro'yxatni bo'sh qoldiring va "activeCompoundsVerified" ni false qiling.
5. Katalog mosligi: Quyidagi tasdiqlangan katalog turlaridan biriga aniq mos kelsa, "matchedCatalogId" maydoniga uning "id" qiymatini yozing, aks holda null qoldiring:
${JSON.stringify(CATALOG_REFERENCE)}

6. MORFOLOGIK XUSUSIYATLARNI AJRATIB OLISH ("extractedFeatures"):
Rasmda faqat HAQIQATDAN KO'RINIB TURGAN belgilarni quyidagi qat'iy kodlardan biriga moslab belgilang. Agar rasm sifatsiz bo'lsa yoki belgi ko'rinmasa, "aniqlanmadi" qiymatini qo'ying (hech qachon ko'rinmagan belgini taxmin qilmang):
- barg_shakli: "patsimon_ipcha", "tuxumsimon_chozinchoq", "oval_mayda", "teskari_tuxumsimon", "tor_chiziqsimon", "yuraksimon_tuxumsimon", "toq_patsimon_murakkab", "toq_patsimon_qirqilgan", "aniqlanmadi"
- barg_cheti: "chuqur_qirqilgan", "otkir_tishli", "tekis", "kungurali_tishli", "biroz_qayrilgan", "aniqlanmadi"
- barg_rangi: "och_yashil", "yashil", "toq_yashil", "kumushrang_yashil", "aniqlanmadi"
- gul_rangi: "oq_sariq_markazli", "och_binafsha", "yorqin_sariq", "toq_sariq_oltin", "binafsha", "oq_och_sariq", "pushti_oq", "och_pushti", "gul_yoq", "aniqlanmadi"
- gul_shakli: "savatcha_romashka", "boshoqsimon_toplam", "besh_yaproqli_yulduz", "yirik_kop_qatorli_savatcha", "halqasimon_boshoq", "qoltiq_toplam", "besh_yaproqli_yakka", "qalqonsimon_soyabon", "aniqlanmadi"
- osimlik_boyi: "past_15_40_sm", "orta_30_80_sm", "baland_60_150_sm", "buta_150_300_sm", "aniqlanmadi"
- barg_joylashuvi: "navbatma_navbat", "qarama_qarshi", "aniqlanmadi"
- poya_xususiyatlari: "silliq_shoxlangan", "tort_qirrali", "ikki_qovurgali_silindr", "tukli_yopishqoq", "yogochlashgan_buta", "tikanli_buta", "ichi_bosh_egatli", "aniqlanmadi"`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    identified: {
      type: Type.BOOLEAN,
      description: 'True only if the plant species can be reliably identified from the image.',
    },
    uzbekName: {
      type: Type.STRING,
      description:
        'Uzbek Latin script name of the plant, or "O‘simlikni aniq aniqlash imkoni bo‘lmadi" when identified is false.',
    },
    latinName: {
      type: Type.STRING,
      nullable: true,
      description: 'Scientific Latin binomial name if identified, otherwise null.',
    },
    family: {
      type: Type.STRING,
      nullable: true,
      description: 'Botanical family name in Latin if identified, otherwise null.',
    },
    matchedCatalogId: {
      type: Type.STRING,
      nullable: true,
      description: 'Matching catalog plant id if it matches the provided curated list, otherwise null.',
    },
    confidenceLevel: {
      type: Type.STRING,
      description: 'One of: yuqori, o‘rtacha, past, aniqlanmadi',
    },
    confidencePercent: {
      type: Type.INTEGER,
      nullable: true,
      description:
        'Estimated visual confidence 0-100 ONLY when reliably estimable for an identified plant; otherwise null.',
    },
    uncertaintyReason: {
      type: Type.STRING,
      nullable: true,
      description: 'Reason why identification failed or is uncertain, in Uzbek Latin script.',
    },
    botanicalDescription: {
      type: Type.STRING,
      description: 'Botanical description in Uzbek Latin script.',
    },
    characteristics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Key visible botanical characteristics in Uzbek Latin script.',
    },
    traditionalUses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Traditional/folk medicinal uses clearly framed as historical/traditional, never medical advice.',
    },
    scientificEvidence: {
      type: Type.STRING,
      description:
        'Objective summary of scientifically established evidence vs limitations in Uzbek Latin script.',
    },
    activeCompounds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Verified active phytochemical compounds only; empty array if unverified or unidentified.',
    },
    activeCompoundsVerified: {
      type: Type.BOOLEAN,
      description: 'True only if activeCompounds are reliably verified for the identified species.',
    },
    safetyPrecautions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Safety precautions and warnings in Uzbek Latin script.',
    },
    lookalikeWarning: {
      type: Type.STRING,
      description: 'Warning about toxic or dangerous lookalike species in Uzbek Latin script.',
    },
    contraindications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Potential side effects and contraindications in Uzbek Latin script.',
    },
    extractedFeatures: {
      type: Type.OBJECT,
      description: 'Structured morphological features observed directly in the photo.',
      properties: {
        barg_shakli: { type: Type.STRING },
        barg_cheti: { type: Type.STRING },
        barg_rangi: { type: Type.STRING },
        gul_rangi: { type: Type.STRING },
        gul_shakli: { type: Type.STRING },
        osimlik_boyi: { type: Type.STRING },
        barg_joylashuvi: { type: Type.STRING },
        poya_xususiyatlari: { type: Type.STRING },
      },
      required: [
        'barg_shakli',
        'barg_cheti',
        'barg_rangi',
        'gul_rangi',
        'gul_shakli',
        'osimlik_boyi',
        'barg_joylashuvi',
        'poya_xususiyatlari',
      ],
    },
  },
  required: [
    'identified',
    'uzbekName',
    'confidenceLevel',
    'botanicalDescription',
    'characteristics',
    'traditionalUses',
    'scientificEvidence',
    'activeCompounds',
    'activeCompoundsVerified',
    'safetyPrecautions',
    'lookalikeWarning',
    'contraindications',
    'extractedFeatures',
  ],
};

function sanitizeBase64Payload(raw: string): string {
  const trimmed = raw.trim();
  const commaIdx = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && commaIdx !== -1) {
    return trimmed.slice(commaIdx + 1).replace(/\s+/g, '');
  }
  return trimmed.replace(/\s+/g, '');
}

const DEFAULT_FEATURES: BotanicalFeatures = {
  barg_shakli: 'aniqlanmadi',
  barg_cheti: 'aniqlanmadi',
  barg_rangi: 'aniqlanmadi',
  gul_rangi: 'aniqlanmadi',
  gul_shakli: 'aniqlanmadi',
  osimlik_boyi: 'aniqlanmadi',
  barg_joylashuvi: 'aniqlanmadi',
  poya_xususiyatlari: 'aniqlanmadi',
};

function normalizeFeatures(input: Partial<BotanicalFeatures> | undefined): BotanicalFeatures {
  return {
    barg_shakli: typeof input?.barg_shakli === 'string' ? input.barg_shakli : 'aniqlanmadi',
    barg_cheti: typeof input?.barg_cheti === 'string' ? input.barg_cheti : 'aniqlanmadi',
    barg_rangi: typeof input?.barg_rangi === 'string' ? input.barg_rangi : 'aniqlanmadi',
    gul_rangi: typeof input?.gul_rangi === 'string' ? input.gul_rangi : 'aniqlanmadi',
    gul_shakli: typeof input?.gul_shakli === 'string' ? input.gul_shakli : 'aniqlanmadi',
    osimlik_boyi: typeof input?.osimlik_boyi === 'string' ? input.osimlik_boyi : 'aniqlanmadi',
    barg_joylashuvi:
      typeof input?.barg_joylashuvi === 'string' ? input.barg_joylashuvi : 'aniqlanmadi',
    poya_xususiyatlari:
      typeof input?.poya_xususiyatlari === 'string' ? input.poya_xususiyatlari : 'aniqlanmadi',
  };
}

async function callRandomForestPredict(
  features: BotanicalFeatures
): Promise<RandomForestPrediction | null> {
  try {
    const mlReady = await ensureMlServiceStarted();
    if (mlReady) {
      const res = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(features),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        return (await res.json()) as RandomForestPrediction;
      }
    }
  } catch (err) {
    console.warn('FastAPI ML service fallback triggered:', err);
  }

  return predictWithExportedForest(features);
}

function evaluateConsensus(
  geminiResult: PlantIdentificationResult,
  rfResult: RandomForestPrediction | null
): { status: ConsensusStatus; warning: string | null } {
  if (!geminiResult.identified) {
    return {
      status: 'unidentified',
      warning:
        'Gemini Vision rasm bo‘yicha o‘simlik turini ishonchli aniqlay olmadi. Natija noaniq deb belgilandi.',
    };
  }

  if (!rfResult) {
    return {
      status: 'ml_unavailable',
      warning:
        'Random Forest klassifikatsiya xizmati vaqtincha javob bermadi. Faqat vizual tahlil ko‘rsatildi — natijani mutaxassis bilan tekshiring.',
    };
  }

  if (rfResult.insufficient_input || !rfResult.predicted_class) {
    return {
      status: 'insufficient_input',
      warning:
        rfResult.warning ||
        'Rasmdan yetarli morfologik xususiyatlar ajratib olinmadi. Random Forest tasdig‘isiz natija yakuniy hisoblanmaydi.',
    };
  }

  const geminiId = geminiResult.matchedCatalogId;
  const rfId = rfResult.predicted_class.id;

  if (!geminiId) {
    return {
      status: 'disagreement',
      warning: `Diqqat: Gemini Vision ushbu o‘simlikni «${geminiResult.uzbekName}» deb baholadi, biroq Random Forest modeli faqat 8 ta katalog turi bo‘yicha o‘qitilgani sababli eng yaqin «${rfResult.predicted_class.uzbek_name}» sinfini ko‘rsatdi. Modellar o‘rtasida to‘liq moslik yo‘q — natija noaniq hisoblanadi.`,
    };
  }

  if (geminiId !== rfId) {
    return {
      status: 'disagreement',
      warning: `Modellar o‘rtasida tafovut aniqlandi: Gemini Vision «${geminiResult.uzbekName}» turini, Random Forest klassifikatori esa morfologik belgilar asosida «${rfResult.predicted_class.uzbek_name}» (${Math.round(rfResult.top_probability * 100)}%) sinfini bashorat qildi. Ishonchsiz identifikatsiya sababli mutaxassis botanik bilan tekshiring.`,
    };
  }

  if (rfResult.top_probability < 0.5 || geminiResult.confidenceLevel === 'past') {
    return {
      status: 'low_confidence',
      warning:
        rfResult.warning ||
        'Ikkala model bir xil turga ishora qilsa-da, ishonchlilik yoki ehtimollik ko‘rsatkichi past. Aniqroq yorug‘likda yangi surat oling.',
    };
  }

  return {
    status: 'agreed',
    warning: null,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const mlOk = await isMlHealthy();
    const exportedReady = getExportedModelInfo() !== null;
    res.json({
      ok: true,
      service: 'herbscan-api',
      mlServiceReady: mlOk || exportedReady,
      mlBackend: mlOk ? 'fastapi-sklearn' : exportedReady ? 'exported-sklearn-forest' : 'none',
    });
  });

  app.get('/api/ml/model-info', async (_req: Request, res: Response) => {
    try {
      const mlReady = await ensureMlServiceStarted();
      if (mlReady) {
        const mlRes = await fetch(`${ML_SERVICE_URL}/model-info`, {
          signal: AbortSignal.timeout(3000),
        });
        if (mlRes.ok) {
          res.json(await mlRes.json());
          return;
        }
      }
    } catch {
      // Fall back to exported metadata
    }

    const exported = getExportedModelInfo();
    if (exported) {
      res.json(exported);
      return;
    }
    res.status(503).json({ error: 'Random Forest xizmati hozircha mavjud emas.' });
  });

  app.post('/api/ml/predict', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<BotanicalFeatures> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Botanik xususiyatlar JSON ko‘rinishida yuborilishi shart.' });
        return;
      }

      const features = normalizeFeatures(body);
      const prediction = await callRandomForestPredict(features);
      if (!prediction) {
        res.status(503).json({
          error: 'Random Forest klassifikatsiya xizmatiga ulanib bo‘lmadi.',
        });
        return;
      }
      res.json(prediction);
    } catch {
      res.status(503).json({
        error: 'Random Forest klassifikatsiya xizmatiga ulanib bo‘lmadi.',
      });
    }
  });

  app.post('/api/analyze-plant', async (req: Request, res: Response) => {
    try {
      const body = req.body as { imageBase64?: unknown; mimeType?: unknown } | undefined;
      if (!body || typeof body.imageBase64 !== 'string' || typeof body.mimeType !== 'string') {
        res.status(400).json({
          error: 'Rasm ma’lumotlari noto‘g‘ri yuborildi. Iltimos, qaytadan urinib ko‘ring.',
        });
        return;
      }

      const mimeType = body.mimeType.trim().toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          error: 'Qo‘llab-quvvatlanmaydigan rasm formati. JPEG, PNG yoki WEBP rasm yuklang.',
        });
        return;
      }

      const cleanBase64 = sanitizeBase64Payload(body.imageBase64);
      if (!cleanBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
        res.status(400).json({
          error: 'Rasm faylini o‘qib bo‘lmadi. Boshqa rasm tanlang.',
        });
        return;
      }

      const decodedSize = Buffer.byteLength(cleanBase64, 'base64');
      if (decodedSize === 0 || decodedSize > MAX_IMAGE_BYTES) {
        res.status(400).json({
          error: 'Rasm hajmi 8 MB dan oshmasligi kerak.',
        });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Sun’iy intellekt tahlil xizmati hozircha sozlanmagan. Iltimos, server muhitida GEMINI_API_KEY kalitini tekshiring.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: 'Ushbu rasmdagi o‘simlikni botanik jihatdan tahlil qiling va rasmda ko‘rinib turgan 8 ta morfologik xususiyatni (extractedFeatures) ajratib bering. Agar rasm aniq bo‘lmasa yoki tur ishonchli aniqlanmasa, halol ravishda aniqlanmaganini bildiring.',
            },
          ],
        },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Tahlil natijasi bo‘sh qaytdi. Iltimos, boshqa rasm bilan urinib ko‘ring.',
        });
        return;
      }

      let parsed: PlantIdentificationResult;
      try {
        parsed = JSON.parse(rawText) as PlantIdentificationResult;
      } catch {
        res.status(502).json({
          error: 'Sun’iy intellekt javobini qayta ishlashda xatolik yuz berdi.',
        });
        return;
      }

      const extractedFeatures = normalizeFeatures(parsed.extractedFeatures ?? DEFAULT_FEATURES);
      parsed.extractedFeatures = extractedFeatures;

      if (!parsed.identified) {
        parsed.uzbekName = 'O‘simlikni aniq aniqlash imkoni bo‘lmadi';
        parsed.latinName = null;
        parsed.matchedCatalogId = null;
        parsed.confidenceLevel = 'aniqlanmadi';
        parsed.confidencePercent = null;
        parsed.activeCompounds = [];
        parsed.activeCompoundsVerified = false;
      } else if (parsed.matchedCatalogId) {
        const verified = MEDICINAL_PLANTS.find((p) => p.id === parsed.matchedCatalogId);
        if (verified) {
          parsed.uzbekName = verified.uzbekName;
          parsed.latinName = verified.latinName;
          parsed.family = verified.family;
          parsed.botanicalDescription = verified.botanicalDescription;
          parsed.characteristics = verified.characteristics;
          parsed.traditionalUses = verified.traditionalUses;
          parsed.scientificEvidence = verified.scientificEvidence;
          parsed.activeCompounds = verified.activeCompounds;
          parsed.activeCompoundsVerified = true;
          parsed.safetyPrecautions = verified.safetyPrecautions;
          parsed.lookalikeWarning = verified.lookalikeWarning;
          parsed.contraindications = verified.contraindications;
        } else {
          parsed.matchedCatalogId = null;
        }
      }

      const rfPrediction = await callRandomForestPredict(extractedFeatures);
      parsed.randomForest = rfPrediction;

      const consensus = evaluateConsensus(parsed, rfPrediction);
      parsed.consensusStatus = consensus.status;
      parsed.consensusWarning = consensus.warning;

      res.json({ result: parsed });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('Analyze plant error:', errObj?.message || error);

      if (errObj?.status === 400 || errObj?.status === 403) {
        res.status(502).json({
          error:
            'API kaliti bilan bog‘liq muammo yuz berdi. Settings > Secrets bo‘limida GEMINI_API_KEY ni tekshiring.',
        });
        return;
      }
      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'So‘rovlar limiti vaqtincha tugadi. Birozdan so‘ng qayta urinib ko‘ring.',
        });
        return;
      }

      res.status(500).json({
        error: 'Rasmni tahlil qilishda kutilmagan server xatoligi yuz berdi. Qaytadan urinib ko‘ring.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`HerbScan AI server running on http://0.0.0.0:${PORT}`);
    // Start Python FastAPI Random Forest microservice in background after listening on PORT
    void ensureMlServiceStarted();
  });

  const cleanup = () => {
    if (mlProcess && !mlProcess.killed) {
      mlProcess.kill('SIGTERM');
    }
    server.close();
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
