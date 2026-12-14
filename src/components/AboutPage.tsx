import { BookOpen, Cpu, ShieldAlert } from 'lucide-react';
import type { AppRoute } from './Header.tsx';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export default function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#D4DED0] pb-6">
        <p className="text-xs font-medium tracking-wide text-[#3E6655]">Akademik va ma’rifiy loyiha</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#142119] sm:text-4xl">
          HerbScan AI loyihasi haqida
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#516157]">
          HerbScan AI — sun’iy intellektning kompyuter ko‘rishi imkoniyatlarini tasdiqlangan
          botanik va farmakognostik ma’lumotlar bazasi bilan birlashtiruvchi ta’lim platformasi.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-[#D4DED0] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#174435]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <h2>Loyihaning maqsadi</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#516157]">
            Ko‘plab dorivor o‘simliklarning tashqi morfologiyasi, ilmiy nomlanishi, kimyoviy tarkibi
            va xavfsizlik talablari haqidagi ishonchli o‘zbek tilidagi ma’lumotlar tarqoq holda
            mavjud. HerbScan AI talabalar, botanika ixlosmandlari va tadqiqotchilar uchun surat
            orqali o‘simliklarni dastlabki tanish va xalq tabobati an’analari bilan zamonaviy ilmiy
            dalillarni aniq ajratib o‘rganish imkoniyatini beradi.
          </p>
        </section>

        <section className="rounded-xl border border-[#D4DED0] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#174435]">
            <Cpu className="h-5 w-5" aria-hidden="true" />
            <h2>Texnologik yondashuv va cheklovlar</h2>
          </div>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#516157]">
            <p>
              Foydalanuvchi yuklagan rasm xavfsiz server orqali Gemini Vision tizimiga yuboriladi.
              Model o‘simlikning barg shakli, cheti, rangi, gul tuzilishi, poya va bo‘y kabi 8 ta
              morfologik belgisini ajratib oladi. So‘ngra bu belgilar Python va scikit-learn asosida
              o‘qitilgan Random Forest klassifikatoriga uzatiladi va ikki model natijalari o‘zaro
              solishtiriladi.
            </p>
            <p className="font-medium text-[#142119]">Asosiy texnik va ilmiy cheklovlar:</p>
            <ul className="space-y-2 text-xs leading-relaxed">
              <li>
                • Birgina fotosurat har doim botanik tur darajasida yakuniy aniqlikni kafolatlay
                olmaydi (ayniqsa gullamagan, quritilgan yoki maydalangan namunalarda).
              </li>
              <li>
                • Tizim noaniq yoki xira rasmlarda hech qachon taxminiy nom bermaydi va aniqlash
                imkoni bo‘lmaganini ochiq ko‘rsatadi.
              </li>
              <li>
                • Yakuniy taksonomik tasdiq uchun mikroskopik tahlil, gerbariy namunalari va
                botanik mutaxassis ko‘rigi zarur bo‘ladi.
              </li>
            </ul>
          </div>
        </section>

        <section className="rounded-xl border border-[#E5C99B] bg-[#FDF7EC] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#8A4B08]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <h2>Tibbiy va xavfsizlik mas’uliyati</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#514231]">
            <li>
              1. HerbScan AI tibbiy maslahat bermaydi, kasalliklarga tashxis qo‘ymaydi va davolash
              sxemasini tavsiya qilmaydi.
            </li>
            <li>
              2. Hech bir o‘simlik shifokor tayinlagan dori vositasining o‘rnini bosmaydi va biror
              kasallikni «davolaydi» deb da’vo qilinmaydi.
            </li>
            <li>
              3. Yovvoyi tabiatda dorivor turlar zaharli o‘simliklar bilan nihoyatda o‘xshash
              bo‘lishi mumkin. Identifikatsiyasi shubhali bo‘lgan o‘simlikni aslo iste’mol qilmang.
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#174435] px-5 py-2 text-sm font-medium text-white hover:bg-[#103327]"
            >
              AI Skanerga o‘tish
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#D4DED0] bg-white px-5 py-2 text-sm font-medium text-[#142119] hover:bg-[#EFF3EC]"
            >
              Katalogni ko‘rish
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
