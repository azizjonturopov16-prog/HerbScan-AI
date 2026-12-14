import { ArrowLeft, ArrowLeftRight, Camera, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { MedicinalPlant } from '../types/plant.ts';
import PlantVisual from './PlantVisual.tsx';

interface PlantDetailPageProps {
  plant: MedicinalPlant;
  onBackToCatalog: () => void;
  onGoToScanner: () => void;
  onComparePlant: (plant: MedicinalPlant) => void;
}

export default function PlantDetailPage({
  plant,
  onBackToCatalog,
  onGoToScanner,
  onComparePlant,
}: PlantDetailPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D4DED0] pb-5">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#174435] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Katalogga qaytish</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onComparePlant(plant)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4DED0] bg-white px-4 py-2 text-xs font-medium text-[#142119] whitespace-nowrap hover:border-[#174435] hover:bg-[#EFF3EC]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Taqqoslash</span>
          </button>

          <button
            type="button"
            onClick={onGoToScanner}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#174435] px-4 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-[#103327]"
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Skaner bilan tekshirish</span>
          </button>
        </div>
      </div>

      {/* Specimen Header Split */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <figure className="overflow-hidden rounded-xl border border-[#D4DED0] bg-white p-3">
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F4F2EA]">
              <PlantVisual plant={plant} />
            </div>
            <figcaption className="pt-3 text-xs font-serif italic text-[#516157]">
              Namuna {plant.accessionCode} · {plant.latinName}
            </figcaption>
          </figure>

          {/* Accession Metadata Definition List */}
          <dl className="mt-6 divide-y divide-[#D4DED0] rounded-xl border border-[#D4DED0] bg-white px-5">
            <div className="flex justify-between gap-4 py-3.5 text-xs">
              <dt className="font-medium text-[#516157]">Katalog raqami</dt>
              <dd className="font-mono font-medium text-[#142119] tabular-nums">
                {plant.accessionCode}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5 text-xs">
              <dt className="font-medium text-[#516157]">Ilmiy nomi</dt>
              <dd className="font-serif italic text-[#142119]">{plant.latinName}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3.5 text-xs">
              <dt className="font-medium text-[#516157]">Botanik oilasi</dt>
              <dd className="font-medium text-[#142119]">{plant.family}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3.5 text-xs">
              <dt className="font-medium text-[#516157]">O‘rganiladigan qismi</dt>
              <dd className="text-[#142119]">{plant.partUsed}</dd>
            </div>
          </dl>
        </div>

        {/* Main Monograph Body */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#D4DED0] bg-white p-6 sm:p-8">
            <p className="text-xs font-medium tracking-wide text-[#3E6655]">
              Botanik monografiya · {plant.family}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#142119] sm:text-4xl">
              {plant.uzbekName}
            </h1>
            <p className="mt-1 font-serif text-xl italic text-[#3E6655]">{plant.latinName}</p>

            <div className="mt-6 border-t border-[#D4DED0] pt-5">
              <h2 className="text-sm font-semibold text-[#142119]">Botanik tavsif</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#516157]">
                {plant.botanicalDescription}
              </p>
            </div>

            <div className="mt-6 border-t border-[#D4DED0] pt-5">
              <h2 className="text-sm font-semibold text-[#142119]">Asosiy botanik belgilar</h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {plant.characteristics.map((char, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#516157]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174435]"
                      aria-hidden="true"
                    />
                    <span>{char}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Traditional vs Scientific Evidence */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
              <p className="text-xs font-medium text-[#516157]">Tarixiy manbalar</p>
              <h2 className="mt-1 font-serif text-lg font-medium text-[#142119]">
                An’anaviy qo‘llanilishi
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#516157]">
                {plant.traditionalUses.map((use, idx) => (
                  <li key={idx}>• {use}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#D4DED0] bg-[#EFF3EC]/60 p-6">
              <p className="text-xs font-medium text-[#3E6655]">Zamonaviy tadqiqotlar</p>
              <h2 className="mt-1 font-serif text-lg font-medium text-[#142119]">
                Ilmiy asoslangan dalillar
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#516157]">
                {plant.scientificEvidence}
              </p>
            </div>
          </div>

          {/* Active Compounds */}
          <div className="rounded-xl border border-[#D4DED0] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#142119]">Tasdiqlangan faol moddalar</h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {plant.activeCompounds.map((comp, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3.5 py-2.5 text-xs font-medium text-[#142119]"
                >
                  {comp}
                </li>
              ))}
            </ul>
          </div>

          {/* Safety & Contraindications */}
          <div className="rounded-xl border border-[#E5C99B] bg-[#FDF7EC] p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#8A4B08]">
              <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Xavfsizlik choralari va qarshi ko‘rsatmalar</span>
            </div>

            <div className="mt-4 rounded-lg border border-[#E5C99B] bg-white/80 p-4">
              <p className="text-xs font-semibold text-[#8A4B08]">
                O‘xshash va xavfli turlar haqida ogohlantirish
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#514231]">
                {plant.lookalikeWarning}
              </p>
            </div>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#142119]">Ehtiyot choralari</p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#514231]">
                  {plant.safetyPrecautions.map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#142119]">
                  Nojo‘ya ta’sirlar va qarshi ko‘rsatmalar
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#514231]">
                  {plant.contraindications.map((item, idx) => (
                    <li key={idx}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-5 border-t border-[#E5C99B] pt-4 text-[11px] leading-relaxed text-[#6B4E2E]">
              Ushbu ma’lumotlar faqat ta’lim va tanishuv maqsadida taqdim etilgan. O‘simliklar
              kasalliklarni davolovchi dori o‘rnini bosmaydi; sog‘liq bilan bog‘liq har qanday
              holatda malakali shifokorga murojaat qiling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
