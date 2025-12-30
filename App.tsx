
import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import BouquetBuilder from './components/BouquetBuilder';
import GardenGallery from './components/GardenGallery';
import CardEditor from './components/CardEditor';

export type View = 'landing' | 'builder' | 'garden' | 'cardEditor';

export interface Bouquet {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  isBlackAndWhite: boolean;
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [garden, setGarden] = useState<Bouquet[]>([]);
  const [prefersBlackAndWhite, setPrefersBlackAndWhite] = useState(false);
  const [selectedBouquet, setSelectedBouquet] = useState<Bouquet | null>(null);

  const navigateToBuilder = (bw: boolean = false) => {
    setPrefersBlackAndWhite(bw);
    setCurrentView('builder');
  };

  const handleBouquetCreated = (bouquet: Bouquet) => {
    setGarden(prev => [bouquet, ...prev]);
    setSelectedBouquet(bouquet);
    setCurrentView('cardEditor');
  };

  const handleEditExisting = (bouquet: Bouquet) => {
    setSelectedBouquet(bouquet);
    setCurrentView('cardEditor');
  };

  return (
    <div className="min-h-screen bg-[#fdfdf0]">
      {currentView === 'landing' && (
        <LandingPage 
          onBuildBouquet={() => navigateToBuilder(false)} 
          onBuildBlackAndWhite={() => navigateToBuilder(true)}
          onViewGarden={() => setCurrentView('garden')}
        />
      )}
      
      {currentView === 'builder' && (
        <BouquetBuilder 
          initialBW={prefersBlackAndWhite}
          onBack={() => setCurrentView('landing')}
          onSave={handleBouquetCreated}
          onViewGarden={() => setCurrentView('garden')}
        />
      )}

      {currentView === 'garden' && (
        <GardenGallery 
          bouquets={garden}
          onBack={() => setCurrentView('landing')}
          onNewBouquet={() => navigateToBuilder(false)}
          onSelectBouquet={handleEditExisting}
        />
      )}

      {currentView === 'cardEditor' && selectedBouquet && (
        <CardEditor 
          bouquet={selectedBouquet}
          onBack={() => setCurrentView('builder')}
          onFinish={() => setCurrentView('garden')}
        />
      )}
    </div>
  );
};

export default App;
