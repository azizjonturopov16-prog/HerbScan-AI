import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AboutPage from './components/AboutPage.tsx';
import CatalogPage from './components/CatalogPage.tsx';
import ComparePage from './components/ComparePage.tsx';
import Footer from './components/Footer.tsx';
import Header, { type AppRoute } from './components/Header.tsx';
import HomePage from './components/HomePage.tsx';
import PlantDetailPage from './components/PlantDetailPage.tsx';
import ScannerPage from './components/ScannerPage.tsx';
import { MEDICINAL_PLANTS } from './data/plants.ts';
import type { MedicinalPlant } from './types/plant.ts';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedPlant, setSelectedPlant] = useState<MedicinalPlant>(MEDICINAL_PLANTS[0]);
  const [compareLeftPlantId, setCompareLeftPlantId] = useState<string>(MEDICINAL_PLANTS[0].id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, selectedPlant]);

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
  };

  const handleSelectPlant = (plant: MedicinalPlant) => {
    setSelectedPlant(plant);
    setRoute('plant-detail');
  };

  const handleComparePlant = (plant: MedicinalPlant) => {
    setCompareLeftPlantId(plant.id);
    setRoute('compare');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F2] text-[#142119]">
      <Header currentRoute={route} onNavigate={handleNavigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route === 'plant-detail' ? `plant-${selectedPlant.id}` : route}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'home' && (
              <HomePage onNavigate={handleNavigate} onSelectPlant={handleSelectPlant} />
            )}
            {route === 'scanner' && <ScannerPage onSelectPlant={handleSelectPlant} />}
            {route === 'catalog' && <CatalogPage onSelectPlant={handleSelectPlant} />}
            {route === 'compare' && (
              <ComparePage
                initialLeftPlantId={compareLeftPlantId}
                onSelectPlant={handleSelectPlant}
              />
            )}
            {route === 'plant-detail' && (
              <PlantDetailPage
                plant={selectedPlant}
                onBackToCatalog={() => handleNavigate('catalog')}
                onGoToScanner={() => handleNavigate('scanner')}
                onComparePlant={handleComparePlant}
              />
            )}
            {route === 'about' && <AboutPage onNavigate={handleNavigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
