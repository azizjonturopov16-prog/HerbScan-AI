import { ArrowRight, Camera, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { MEDICINAL_PLANTS } from '../data/plants.ts';
import type { MedicinalPlant } from '../types/plant.ts';
import type { AppRoute } from './Header.tsx';
import PlantVisual from './PlantVisual.tsx';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectPlant: (plant: MedicinalPlant) => void;
}

const STEPS = [
  {
    index: '01.',
    title: 'Rasm yuklang yoki suratga oling',
    description:
      'O‘simlik bargi, guli yoki poyasining yorug‘ va aniq suratini qurilmadan yuklang yoxud kamera orqali oling.',
  },
  {
    index: '02.',
    title: 'Sun’iy intellekt morfologik tahlili',
    description:
      'Serverdagi ko‘rish modeli barg shakli, gul tuzilishi va poya belgilarini tahlil qilib, ehtimoliy turni aniqlaydi.',
  },
  {
    index: '03.',
    title: 'Tasdiqlangan botanik ma’lumot',
    description:
      'Natija ishonchli bo‘lsa, botanik tavsif, faol moddalar, an’anaviy qo‘llanilish va xavfsizlik ogohlantirishlari ko‘rsatiladi.',
  },
];

export default function HomePage({ onNavigate, onSelectPlant }: HomePageProps) {
  const featuredPlants = MEDICINAL_PLANTS.filter((p) => p.featured).slice(0, 4);

  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="border-b border-[#D4DED0] bg-[#F8F7F2]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-[#3E6655]">
                Botanik identifikatsiya · Sun’iy intellekt tahlili
              </p>

              <h1 className="mt-4 font-serif text-4xl leading-[1.1] font-medium tracking-tight text-[#142119] sm:text-5xl lg:text-[3.25rem]">
                Discover the World of Medicinal Plants
              </h1>

              <p className="mt-4 font-serif text-xl text-[#174435] sm:text-2xl">
                Dorivor o‘simliklarni sun’iy intellekt yordamida aniqlang
              </p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#516157]">
                O‘simlikning suratini yuklang yoki kameradan foydalaning. Tizim vizual morfologik
                belgilarni tahlil qilib, ilmiy nomlanishi, an’anaviy va tasdiqlangan botanik
                xususiyatlari hamda xavfsizlik ogohlantirishlarini taqdim etadi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#174435] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#103327] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174435]"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>O‘simlikni aniqlash</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D4DED0] bg-white px-5 py-3 text-sm font-medium text-[#142119] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#3E6655] hover:bg-[#EFF3EC]"
                >
                  <span>Katalogni ko‘rish</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-6">
              <figure className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[#D4DED0] bg-white p-3">
                <div className="relative flex-1 overflow-hidden rounded-lg bg-[#EFF3EC] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]">
                  <img
                    src="/src/assets/images/hero_botanical_specimen_1797011747492.jpg"
                    alt="Quritilgan va yangi dorivor o‘simlik namunalari: moychechak, yalpiz va mavrak"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="pt-3 text-xs font-serif italic text-[#516157]">
                  1-rasm · Tasdiqlangan gerbariy va yangi dorivor o‘simlik namunalari
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D4DED0] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#3E6655]">Ishlash tartibi</p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#142119] sm:text-3xl">
              Uch bosqichli botanik tahlil
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#516157]">
            Har bir tahlil natijasi ishonchlilik darajasi va toksik o‘xshash turlar ogohlantirishi
            bilan birga taqdim etiladi.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.index}
              className="rounded-xl border border-[#D4DED0] bg-white p-6 transition-colors duration-150 hover:border-[#3E6655]"
            >
              <p className="font-mono text-sm font-medium text-[#3E6655] tabular-nums">
                {step.index}
              </p>
              <h3 className="mt-3 font-serif text-lg font-medium text-[#142119]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#516157]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Medicinal Plants */}
      <section className="border-y border-[#D4DED0] bg-[#EFF3EC]/45 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#3E6655]">
                Saralangan namunalar
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#142119] sm:text-3xl">
                Tanlangan dorivor o‘simliklar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174435] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Barcha {MEDICINAL_PLANTS.length} ta o‘simlikni ko‘rish</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPlants.map((plant) => (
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
                  <h3 className="mt-2 font-serif text-lg font-medium text-[#142119] group-hover:text-[#174435]">
                    {plant.uzbekName}
                  </h3>
                  <p className="mt-0.5 font-serif text-sm italic text-[#3E6655]">
                    {plant.latinName}
                  </p>
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#516157]">
                    {plant.shortSummary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Safety & Educational Notice */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#E5C99B] bg-[#FDF7EC] p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#8A4B08]">
                <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Ta’lim va xavfsizlik tamoyillari</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#514231]">
                HerbScan AI faqat o‘quv va ilmiy-ma’rifiy maqsadlarda yaratilgan. Tizim kasalliklarga
                tashxis qo‘ymaydi, davolash usullarini buyurmaydi va shifokor tayinlagan dori
                vositalarini o‘simliklar bilan almashtirishni tavsiya etmaydi. Ayrim yovvoyi
                o‘simliklar zaharli bo‘lishi yoki xavfli turlarga tashqi ko‘rinishidan o‘xshashi
                mumkin — shubhali yoki aniqlanmagan o‘simliklarni aslo iste’mol qilmang.
              </p>
            </div>
            <div className="flex flex-col gap-2 md:col-span-4 md:items-end">
              <div className="flex items-center gap-2 text-xs text-[#6B4E2E]">
                <CheckCircle2 className="h-4 w-4 text-[#174435]" aria-hidden="true" />
                <span>An’anaviy va ilmiy dalillar ajratilgan</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#6B4E2E]">
                <Sparkles className="h-4 w-4 text-[#174435]" aria-hidden="true" />
                <span>Noaniqlikda taxminiy javob berilmaydi</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
