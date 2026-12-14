import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute = 'home' | 'scanner' | 'catalog' | 'compare' | 'plant-detail' | 'about';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { route: AppRoute; label: string }[] = [
  { route: 'home', label: 'Bosh sahifa' },
  { route: 'scanner', label: 'AI Skaner' },
  { route: 'catalog', label: 'Katalog' },
  { route: 'compare', label: 'Taqqoslash' },
  { route: 'about', label: 'Loyiha haqida' },
];

export default function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4DED0] bg-[#F8F7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-xl font-semibold tracking-tight text-[#174435] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174435]"
        >
          HerbScan AI
        </button>

        {/* Zone 2: 5 Clean Single-Line Nav Links */}
        <nav aria-label="Asosiy navigatsiya" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === 'catalog' && currentRoute === 'plant-detail');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174435] ${
                  isActive
                    ? 'text-[#174435] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#174435]'
                    : 'text-[#516157] hover:text-[#142119]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('scanner')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#174435] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#103327] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174435]"
          >
            O‘simlikni aniqlash
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4DED0] bg-white text-[#142119] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D4DED0] bg-[#F8F7F2] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobil navigatsiya">
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentRoute === item.route ||
                (item.route === 'catalog' && currentRoute === 'plant-detail');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFF3EC] text-[#174435]'
                      : 'text-[#516157] hover:bg-[#EFF3EC]/60 hover:text-[#142119]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('scanner')}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#174435] px-4 text-sm font-medium text-white"
            >
              O‘simlikni aniqlash
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
