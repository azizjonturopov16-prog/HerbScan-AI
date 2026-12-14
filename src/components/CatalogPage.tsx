import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { MEDICINAL_PLANTS, PLANT_FAMILIES } from '../data/plants.ts';
import type { MedicinalPlant } from '../types/plant.ts';
import PlantVisual from './PlantVisual.tsx';

interface CatalogPageProps {
  onSelectPlant: (plant: MedicinalPlant) => void;
}

export default function CatalogPage({ onSelectPlant }: CatalogPageProps) {
  const [query, setQuery] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');

  const filteredPlants = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return MEDICINAL_PLANTS.filter((plant) => {
      const matchesFamily = selectedFamily === 'all' || plant.family === selectedFamily;
      if (!matchesFamily) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        plant.uzbekName.toLowerCase().includes(normalized) ||
        plant.latinName.toLowerCase().includes(normalized) ||
        plant.family.toLowerCase().includes(normalized)
      );
    });
  }, [query, selectedFamily]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#D4DED0] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#3E6655]">
          Tasdiqlangan botanik arxiv
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#142119] sm:text-4xl">
          Dorivor o‘simliklar katalogi
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#516157]">
          O‘zbekcha yoki ilmiy lotincha nomi bo‘yicha qidiring va har bir o‘simlikning botanik
          tavsifi, faol moddalari hamda xavfsizlik talablari bilan tanishing.
        </p>
      </div>

      {/* Search and Family Filter Bar */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#516157]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="O‘zbekcha yoki lotincha nom..."
            aria-label="O‘simlik qidirish"
            className="min-h-[42px] w-full rounded-lg border border-[#D4DED0] bg-white pr-4 pl-10 text-sm text-[#142119] placeholder:text-[#7A8A80] focus:border-[#174435] focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Botanik oila bo‘yicha saralash"
          className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#EFF3EC] p-1"
        >
          <button
            type="button"
            onClick={() => setSelectedFamily('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              selectedFamily === 'all'
                ? 'bg-white text-[#142119] shadow-xs'
                : 'text-[#516157] hover:text-[#142119]'
            }`}
          >
            Barchasi
          </button>
          {PLANT_FAMILIES.map((family) => (
            <button
              key={family}
              type="button"
              onClick={() => setSelectedFamily(family)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedFamily === family
                  ? 'bg-white text-[#142119] shadow-xs'
                  : 'text-[#516157] hover:text-[#142119]'
              }`}
            >
              {family}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {filteredPlants.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#D4DED0] bg-white p-10 text-center">
          <p className="font-serif text-lg text-[#142119]">Mos keluvchi o‘simlik topilmadi</p>
          <p className="mt-2 text-sm text-[#516157]">
            Qidiruv so‘zini o‘zgartirib ko‘ring yoki «Barchasi» filtrini tanlang.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedFamily('all');
            }}
            className="mt-4 rounded-lg border border-[#D4DED0] bg-[#F8F7F2] px-4 py-2 text-xs font-medium text-[#174435] hover:bg-[#EFF3EC]"
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlants.map((plant) => (
            <button
              key={plant.id}
              type="button"
              onClick={() => onSelectPlant(plant)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#D4DED0] bg-white text-left transition-colors duration-150 hover:border-[#174435] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174435]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#D4DED0] bg-[#F4F2EA]">
                <PlantVisual
                  plant={plant}
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-[#516157]">
                  <span>{plant.family}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{plant.accessionCode}</span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-medium text-[#142119] group-hover:text-[#174435]">
                  {plant.uzbekName}
                </h2>
                <p className="mt-0.5 font-serif text-sm italic text-[#3E6655]">
                  {plant.latinName}
                </p>
                <p className="mt-3 flex-1 text-xs leading-relaxed text-[#516157]">
                  {plant.shortSummary}
                </p>
                <div className="mt-4 flex items-center gap-1.5 border-t border-[#EFF3EC] pt-3 text-xs font-medium text-[#174435]">
                  <span>Batafsil ma’lumot</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
