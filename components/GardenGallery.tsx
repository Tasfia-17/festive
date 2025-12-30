
import React from 'react';
import { Bouquet } from '../App';

interface GardenGalleryProps {
  bouquets: Bouquet[];
  onBack: () => void;
  onNewBouquet: () => void;
  onSelectBouquet?: (bouquet: Bouquet) => void;
}

const GardenGallery: React.FC<GardenGalleryProps> = ({ bouquets, onBack, onNewBouquet, onSelectBouquet }) => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 font-serif-display">
      <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
        <button onClick={onBack} className="text-[10px] uppercase tracking-[0.4em] border-b border-zinc-900 pb-1 font-mono">
          ← Home
        </button>
        <div className="text-center">
          <h2 className="font-logo text-7xl mb-2">My Garden</h2>
          <p className="text-[10px] uppercase tracking-[0.5em] text-zinc-500 font-mono">Archive of Sentiments</p>
        </div>
        <button 
          onClick={onNewBouquet} 
          className="bg-zinc-900 text-white px-8 py-3 text-[10px] uppercase tracking-[0.3em] font-bold font-mono hover:bg-zinc-800 transition-all"
        >
          Grow New
        </button>
      </div>

      {bouquets.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-zinc-400">
          <p className="text-xs uppercase tracking-widest font-mono">Your garden is currently empty.</p>
          <p className="text-[10px] uppercase tracking-widest mt-2 font-mono">Go back to create your first bouquet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
          {bouquets.map((bouquet) => (
            <div key={bouquet.id} className="flex flex-col group cursor-pointer" onClick={() => onSelectBouquet?.(bouquet)}>
              <div className="aspect-[3/4] overflow-hidden bg-white border border-zinc-100 shadow-sm transition-all group-hover:shadow-xl group-hover:-translate-y-1">
                <img 
                  src={bouquet.url} 
                  alt="Bouquet" 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="mt-4 flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono">
                    {new Date(bouquet.timestamp).toLocaleDateString()}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono italic">
                    {bouquet.isBlackAndWhite ? 'Monochrome Signature' : 'Vivid Watercolor'}
                  </span>
                </div>
                <div className="text-[10px] uppercase tracking-widest underline opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                  Create Card
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {bouquets.length > 0 && (
        <div className="mt-24 border-t border-zinc-100 pt-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.5em] text-zinc-400 mb-8 italic">
            "Flowers are the music of the ground. From earth's lips spoken without sound."
          </p>
        </div>
      )}
    </div>
  );
};

export default GardenGallery;
