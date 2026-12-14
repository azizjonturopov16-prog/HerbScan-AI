import type { AppRoute } from './Header.tsx';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#D4DED0] bg-[#EFF3EC]/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-serif text-lg font-semibold text-[#174435]">HerbScan AI</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#516157]">
              Dorivor o‘simliklarni sun’iy intellekt yordamida tanish va tasdiqlangan botanik
              ma’lumotlar bilan tanishish uchun yaratilgan akademik-ma’rifiy platforma.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#516157]">
              Bo‘limlar
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-[#142119] hover:text-[#174435] hover:underline"
                >
                  Bosh sahifa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('scanner')}
                  className="text-[#142119] hover:text-[#174435] hover:underline"
                >
                  AI Skaner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="text-[#142119] hover:text-[#174435] hover:underline"
                >
                  Dorivor o‘simliklar katalogi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="text-[#142119] hover:text-[#174435] hover:underline"
                >
                  O‘simliklarni taqqoslash
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-[#142119] hover:text-[#174435] hover:underline"
                >
                  Loyiha haqida
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#516157]">
              Tibbiy eslatma
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#516157]">
              Ushbu tizim faqat o‘quv va ma’lumot olish maqsadida ishlaydi. Tashxis qo‘ymaydi,
              davolash tayinlamaydi va shifokor ko‘rigining o‘rnini bosmaydi.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#D4DED0] pt-6 text-xs text-[#516157] sm:flex-row sm:items-center">
          <p>© 2026 HerbScan AI. Ta’lim va ilmiy-botanik tanishuv platformasi.</p>
          <p>Noma’lum o‘simlikni hech qachon iste’mol qilmang.</p>
        </div>
      </div>
    </footer>
  );
}
