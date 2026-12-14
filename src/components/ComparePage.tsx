import { useMemo, useState } from 'react';
import { ArrowLeftRight, BookOpen, CheckCircle2, ShieldAlert } from 'lucide-react';
import { MEDICINAL_PLANTS } from '../data/plants.ts';
import type { MedicinalPlant } from '../types/plant.ts';
import PlantVisual from './PlantVisual.tsx';

interface ComparePageProps {
  initialLeftPlantId?: string;
  onSelectPlant: (plant: MedicinalPlant) => void;
}

export default function ComparePage({ initialLeftPlantId, onSelectPlant }: ComparePageProps) {
  const defaultLeft = initialLeftPlantId || MEDICINAL_PLANTS[0].id;
  const defaultRight =
    MEDICINAL_PLANTS.find((p) => p.id !== defaultLeft)?.id || MEDICINAL_PLANTS[1].id;

  const [leftId, setLeftId] = useState<string>(defaultLeft);
  const [rightId, setRightId] = useState<string>(defaultRight);

  const leftPlant = useMemo(
    () => MEDICINAL_PLANTS.find((p) => p.id === leftId) || MEDICINAL_PLANTS[0],
    [leftId]
  );
  const rightPlant = useMemo(
    () => MEDICINAL_PLANTS.find((p) => p.id === rightId) || MEDICINAL_PLANTS[1],
    [rightId]
  );

  const isSamePlant = leftPlant.id === rightPlant.id;

  // Identify shared compound keywords (e.g. Flavonoidlar, Rozmarin kislotasi, Karotenoidlar)
  const sharedCompoundKeywords = useMemo(() => {
    const keywords = ['flavonoid', 'rozmarin', 'karotenoid', 'efir moy', 'tanin'];
    return keywords.filter((kw) => {
      const inLeft = leftPlant.activeCompounds.some((c) => c.toLowerCase().includes(kw));
      const inRight = rightPlant.activeCompounds.some((c) => c.toLowerCase().includes(kw));
      return inLeft && inRight;
    });
  }, [leftPlant, rightPlant]);

  const handleSwap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#D4DED0] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#3E6655]">
          Qiyosiy farmakognoziya
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#142119] sm:text-4xl">
          Dorivor o‘simliklarni taqqoslash
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#516157]">
          Ikki dorivor o‘simlikni tanlang va ularning tasdiqlangan faol moddalari, an’anaviy
          qo‘llanilishi, ilmiy dalillari hamda xavfsizlik talablarini yonma-yon solishtiring.
        </p>
      </div>

      {/* Selector Controls */}
      <div className="mt-8 rounded-xl border border-[#D4DED0] bg-white p-5 sm:p-6">
        <div className="grid items-end gap-4 md:grid-cols-11">
          <div className="md:col-span-5">
            <label
              htmlFor="compare-left-select"
              className="block text-xs font-semibold text-[#516157]"
            >
              Birinchi o‘simlik
            </label>
            <select
              id="compare-left-select"
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3.5 text-sm font-medium text-[#142119] focus:border-[#174435] focus:outline-none"
            >
              {MEDICINAL_PLANTS.map((plant) => (
                <option key={plant.id} value={plant.id}>
                  {plant.uzbekName} ({plant.latinName})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center md:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="O‘simliklar o‘rnini almashtirish"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#D4DED0] bg-[#EFF3EC] text-[#174435] transition-colors hover:bg-[#174435] hover:text-white"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="compare-right-select"
              className="block text-xs font-semibold text-[#516157]"
            >
              Ikkinchi o‘simlik
            </label>
            <select
              id="compare-right-select"
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3.5 text-sm font-medium text-[#142119] focus:border-[#174435] focus:outline-none"
            >
              {MEDICINAL_PLANTS.map((plant) => (
                <option key={plant.id} value={plant.id}>
                  {plant.uzbekName} ({plant.latinName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {isSamePlant && (
          <div className="mt-4 rounded-lg border border-[#E5C99B] bg-[#FDF7EC] px-4 py-3 text-xs text-[#8A4B08]">
            Ikkala tomonda bir xil o‘simlik tanlangan. Mazmunli taqqoslash uchun turli o‘simliklarni
            tanlang.
          </div>
        )}

        {!isSamePlant && sharedCompoundKeywords.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EFF3EC] pt-4 text-xs text-[#3E6655]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#174435]" aria-hidden="true" />
            <span>
              Umumiy fitokimyoviy guruhlar aniqlandi:{' '}
              <span className="font-medium text-[#142119]">
                {sharedCompoundKeywords.join(', ')}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Columns */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {[leftPlant, rightPlant].map((plant, idx) => (
          <article
            key={`${plant.id}-${idx}`}
            className="flex flex-col overflow-hidden rounded-xl border border-[#D4DED0] bg-white"
          >
            {/* Header & Photo */}
            <div className="grid border-b border-[#D4DED0] sm:grid-cols-12">
              <div className="aspect-[4/3] bg-[#F4F2EA] sm:col-span-5 sm:aspect-auto">
                <PlantVisual plant={plant} />
              </div>
              <div className="flex flex-col justify-between p-5 sm:col-span-7">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#516157]">
                    <span>{plant.family}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{plant.accessionCode}</span>
                  </div>
                  <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#142119]">
                    {plant.uzbekName}
                  </h2>
                  <p className="mt-0.5 font-serif text-sm italic text-[#3E6655]">
                    {plant.latinName}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#516157]">
                    <span className="font-semibold text-[#142119]">Qismi:</span> {plant.partUsed}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlant(plant)}
                  className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#174435] hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>To‘liq monografiyani ochish</span>
                </button>
              </div>
            </div>

            {/* Active Compounds */}
            <div className="border-b border-[#D4DED0] p-6">
              <h3 className="text-sm font-semibold text-[#142119]">
                Tasdiqlangan faol moddalar
              </h3>
              <ul className="mt-3 space-y-2">
                {plant.activeCompounds.map((compound, cIdx) => (
                  <li
                    key={cIdx}
                    className="rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-3.5 py-2 text-xs font-medium text-[#142119]"
                  >
                    {compound}
                  </li>
                ))}
              </ul>
            </div>

            {/* Traditional Uses */}
            <div className="border-b border-[#D4DED0] p-6">
              <p className="text-xs font-medium text-[#516157]">Tarixiy manbalar</p>
              <h3 className="mt-0.5 font-serif text-lg font-medium text-[#142119]">
                An’anaviy qo‘llanilishi
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#516157]">
                {plant.traditionalUses.map((use, uIdx) => (
                  <li key={uIdx}>• {use}</li>
                ))}
              </ul>
            </div>

            {/* Scientific Evidence */}
            <div className="border-b border-[#D4DED0] bg-[#EFF3EC]/45 p-6">
              <p className="text-xs font-medium text-[#3E6655]">Farmakognoziya</p>
              <h3 className="mt-0.5 font-serif text-lg font-medium text-[#142119]">
                Ilmiy dalillar darajasi
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#516157]">
                {plant.scientificEvidence}
              </p>
            </div>

            {/* Safety & Contraindications */}
            <div className="flex-1 bg-[#FDF7EC]/75 p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#8A4B08]">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Xavfsizlik va qarshi ko‘rsatmalar</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#514231]">
                {plant.contraindications.map((item, sIdx) => (
                  <li key={sIdx}>• {item}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      {/* Educational Disclaimer */}
      <div className="mt-8 rounded-xl border border-[#E5C99B] bg-[#FDF7EC] p-5 text-xs leading-relaxed text-[#514231]">
        Taqqoslash ma’lumotlari faqat o‘quv va ilmiy-tanishuv maqsadida taqdim etiladi. Ikki
        o‘simlikni birgalikda qo‘llash yoki tibbiy muolaja o‘rnida ishlatishdan oldin malakali
        shifokor bilan maslahatlashing.
      </div>
    </div>
  );
}
