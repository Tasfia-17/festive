
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bouquet } from '../App';

interface BouquetBuilderProps {
  initialBW: boolean;
  onBack: () => void;
  onSave: (bouquet: Bouquet) => void;
  onViewGarden: () => void;
}

type FlowerType = 'rose' | 'lily' | 'orchid';

interface FlowerInstance {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  colors: string[];
  isBlooming: boolean;
  phase: number; // 0 to 1
  breathOffset: number;
  type: FlowerType;
}

type LeafType = 'willow' | 'round' | 'fern' | 'blade' | 'wispy';

interface LeafInstance {
  id: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  type: LeafType;
  color?: string;
}

interface FallingPetal {
  id: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  speedX: number;
  speedY: number;
  rotSpeed: number;
  color: string;
  opacity: number;
}

const PALETTE_CATEGORIES = [
  {
    category: 'Classic & Elegant',
    palettes: [
      { name: 'Red + White', colors: ['#9b2c2c', '#ffffff', '#fdfcf0'] },
      { name: 'White + Ivory', colors: ['#ffffff', '#fffff0', '#f5f5dc'] },
      { name: 'Blush Pink + White', colors: ['#fecaca', '#ffffff', '#fff1f2'] },
      { name: 'Cream + Soft Peach', colors: ['#fff7ed', '#ffedd5', '#fed7aa'] },
      { name: 'Burgundy + Ivory', colors: ['#7f1d1d', '#fffff0', '#fefce8'] },
    ]
  },
  {
    category: 'Romantic & Soft',
    palettes: [
      { name: 'Pink + White', colors: ['#f472b6', '#ffffff', '#fce7f3'] },
      { name: 'Blush + Lavender', colors: ['#fbcfe8', '#e9d5ff', '#f5f3ff'] },
      { name: 'Peach + Pink', colors: ['#fdba74', '#f9a8d4', '#fff7ed'] },
      { name: 'Baby Pink + Cream', colors: ['#fce7f3', '#fff7ed', '#ffffff'] },
      { name: 'Lilac + Blush', colors: ['#d8b4fe', '#fbcfe8', '#f3e8ff'] },
    ]
  },
  {
    category: 'Bright & Cheerful',
    palettes: [
      { name: 'Yellow + White', colors: ['#facc15', '#ffffff', '#fefce8'] },
      { name: 'Orange + Yellow', colors: ['#f97316', '#fbbf24', '#fff7ed'] },
      { name: 'Coral + Peach', colors: ['#fb7185', '#fdba74', '#fff1f2'] },
      { name: 'Sunflower + Green', colors: ['#f59e0b', '#166534', '#fef3c7'] },
      { name: 'Pink + Yellow', colors: ['#ec4899', '#facc15', '#fdf2f8'] },
    ]
  },
  {
    category: 'Fresh & Natural',
    palettes: [
      { name: 'White + Green', colors: ['#ffffff', '#166534', '#f0fdf4'] },
      { name: 'Peach + Green', colors: ['#fdba74', '#15803d', '#fff7ed'] },
      { name: 'Lavender + Green', colors: ['#c084fc', '#166534', '#f5f3ff'] },
      { name: 'Cream + Eucalyptus', colors: ['#fff7ed', '#6b7280', '#ecfdf5'] },
      { name: 'Pink + Sage', colors: ['#f9a8d4', '#86efac', '#fdf2f8'] },
    ]
  },
  {
    category: 'Bold & Dramatic',
    palettes: [
      { name: 'Red + Black', colors: ['#dc2626', '#18181b', '#450a0a'] },
      { name: 'Purple + White', colors: ['#7e22ce', '#ffffff', '#f5f3ff'] },
      { name: 'Burgundy + Dark Green', colors: ['#7f1d1d', '#064e3b', '#450a0a'] },
      { name: 'Deep Pink + Purple', colors: ['#be185d', '#6b21a8', '#fdf2f8'] },
      { name: 'Royal Blue + White', colors: ['#1d4ed8', '#ffffff', '#eff6ff'] },
    ]
  },
  {
    category: 'Unique & Trendy',
    palettes: [
      { name: 'Blue + Yellow', colors: ['#3b82f6', '#facc15', '#eff6ff'] },
      { name: 'Peach + Lavender', colors: ['#fdba74', '#c084fc', '#fff7ed'] },
      { name: 'Coral + Turquoise', colors: ['#fb7185', '#2dd4bf', '#fff1f2'] },
      { name: 'Dusty Rose + Gray', colors: ['#9d174d', '#94a3b8', '#fdf2f8'] },
      { name: 'Mauve + Silver', colors: ['#86198f', '#cbd5e1', '#fdf4ff'] },
    ]
  },
  {
    category: 'Minimal & Modern',
    palettes: [
      { name: 'White + White', colors: ['#ffffff', '#f8fafc', '#f1f5f9'] },
      { name: 'Ivory + Beige', colors: ['#fffff0', '#f5f5dc', '#fafaf9'] },
      { name: 'Nude + Blush', colors: ['#eddecb', '#fbcfe8', '#fafaf9'] },
      { name: 'White + Pastel Pink', colors: ['#ffffff', '#fce7f3', '#fff1f2'] },
      { name: 'Cream + Soft Gray', colors: ['#fff7ed', '#cbd5e1', '#f8fafc'] },
    ]
  }
];

const BouquetBuilder: React.FC<BouquetBuilderProps> = ({ initialBW, onBack, onSave, onViewGarden }) => {
  const [flowers, setFlowers] = useState<FlowerInstance[]>([]);
  const [leaves, setLeaves] = useState<LeafInstance[]>([]);
  const [fallingPetals, setFallingPetals] = useState<FallingPetal[]>([]);
  const [activePalette, setActivePalette] = useState(PALETTE_CATEGORIES[0].palettes[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [draggedId, setDraggedId] = useState<{id: string, type: 'flower' | 'leaf'} | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const frame = setInterval(() => {
      timeRef.current += 0.05;
      const t = timeRef.current;

      setFlowers(prev => prev.map(f => {
        let newPhase = f.phase;
        if (f.isBlooming && f.phase < 1) newPhase = Math.min(1, f.phase + 0.02);
        else if (!f.isBlooming && f.phase > 0) newPhase = Math.max(0, f.phase - 0.03);
        return { ...f, phase: newPhase };
      }));

      setFallingPetals(prev => {
        return prev
          .map(p => ({
            ...p,
            x: p.x + p.speedX + Math.sin(t + p.id.length) * 0.2,
            y: p.y + p.speedY,
            rotation: p.rotation + p.rotSpeed,
            opacity: p.y > 180 ? p.opacity - 0.01 : p.opacity
          }))
          .filter(p => p.y < 210 && p.opacity > 0);
      });

      if (flowers.length > 5 && Math.random() > 0.96) {
        const source = flowers[Math.floor(Math.random() * flowers.length)];
        spawnPetal(source.x, source.y, source.colors);
      }
    }, 20);
    return () => clearInterval(frame);
  }, [flowers.length]);

  const spawnPetal = (x: number, y: number, flowerColors?: string[]) => {
    const palette = flowerColors || activePalette.colors;
    const color = palette[Math.floor(Math.random() * palette.length)];
    const newPetal: FallingPetal = {
      id: Math.random().toString(36).substr(2, 9),
      x, y,
      size: 4 + Math.random() * 4,
      rotation: Math.random() * 360,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: 0.4 + Math.random() * 0.6,
      rotSpeed: (Math.random() - 0.5) * 2,
      color,
      opacity: 0.8
    };
    setFallingPetals(prev => [...prev.slice(-40), newPetal]);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedId || !svgRef.current) return;
    const svg = svgRef.current;
    const CTM = svg.getScreenCTM();
    if (!CTM) return;
    const x = (e.clientX - CTM.e) / CTM.a;
    const y = (e.clientY - CTM.f) / CTM.d;

    if (draggedId.type === 'flower') {
      setFlowers(prev => prev.map(f => f.id === draggedId.id ? { ...f, x, y } : f));
    } else {
      setLeaves(prev => prev.map(l => l.id === draggedId.id ? { ...l, x, y } : l));
    }
  };

  const handleMouseUp = () => setDraggedId(null);

  const LeafPrimitive = ({ x, y, rotation, scale, id, type, color }: any) => {
    const renderContent = () => {
      switch (type) {
        case 'blade':
          return (
            <path 
              d="M0 0 Q 8 -40 0 -120 Q -8 -40 0 0 Z" 
              fill={color || "#166534"} 
              stroke="#064e3b" 
              strokeWidth="0.8" 
            />
          );
        case 'wispy':
          return (
            <path 
              d="M0 0 Q 15 -40 5 -90" 
              fill="none" 
              stroke={color || "#f472b6"} 
              strokeWidth="1.2" 
              strokeLinecap="round" 
              strokeDasharray="4 2"
            />
          );
        case 'round':
          return (
            <>
              <path d="M0 0 L0 -35" stroke="#064e3b" strokeWidth="1" strokeLinecap="round" />
              <circle cx="6" cy="-8" r="6" fill="#14532d" opacity="0.8" />
              <circle cx="-6" cy="-16" r="6" fill="#14532d" opacity="0.8" />
              <circle cx="6" cy="-24" r="6" fill="#14532d" opacity="0.8" />
            </>
          );
        case 'fern':
          return (
            <g>
              <path d="M0 0 Q 15 -25 0 -45" stroke="#064e3b" strokeWidth="0.8" fill="none" />
              {Array.from({ length: 8 }).map((_, i) => (
                <g key={i} transform={`translate(${i * 1.2}, ${-i * 4})`}>
                  <path d="M0 0 L15 -3" stroke="#14532d" strokeWidth="1" strokeLinecap="round" />
                  <path d="M0 0 L-15 -3" stroke="#14532d" strokeWidth="1" strokeLinecap="round" />
                </g>
              ))}
            </g>
          );
        case 'willow':
        default:
          return (
            <>
              <path d="M0 0 Q 15 -35 0 -80 Q -15 -35 0 0 Z" fill="#14532d" stroke="#064e3b" strokeWidth="0.8" />
              <path d="M0 0 L0 -70" stroke="#064e3b" strokeWidth="0.6" strokeLinecap="round" opacity="0.4" />
            </>
          );
      }
    };

    return (
      <g 
        transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}
        onMouseDown={(e) => { e.stopPropagation(); setDraggedId({id, type: 'leaf'}); }}
        style={{ cursor: 'move' }}
      >
        {renderContent()}
      </g>
    );
  };

  const FlowerPrimitive = ({ x, y, scale, rotation, colors, phase, id, breathOffset, type }: any) => {
    const [c1, c2, c3] = colors;
    const breath = Math.sin(timeRef.current + breathOffset) * 0.012;
    const baseScaleMult = 0.55; 
    const s = (scale + breath) * phase * baseScaleMult;

    const renderFlower = () => {
      switch (type) {
        case 'lily':
          return (
            <g>
              {[0, 72, 144, 216, 288].map(angle => (
                <path 
                  key={angle}
                  d="M0 0 Q 25 -45 0 -55 Q -25 -45 0 0" 
                  fill={c1} 
                  transform={`rotate(${angle})`}
                  stroke="rgba(0,0,0,0.15)"
                  strokeWidth="1"
                />
              ))}
              <g transform="scale(0.8)">
                <path d="M0 0 L0 -25" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M-6 -25 L6 -25" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />
                <circle cx="0" cy="0" r="5" fill="#facc15" />
              </g>
            </g>
          );
        case 'orchid':
          return (
            <g>
              {[0, 72, 144, 216, 288].map(angle => (
                <path 
                  key={angle}
                  d="M0 0 Q 30 -35 0 -42 Q -30 -35 0 0" 
                  fill={c1} 
                  transform={`rotate(${angle})`}
                  stroke="rgba(0,0,0,0.1)"
                  strokeWidth="0.6"
                />
              ))}
              <circle cx="0" cy="0" r="3" fill="#d97706" />
            </g>
          );
        case 'rose':
        default:
          return (
            <g>
              <path d="M0 0C0 0 22 -40 40 0C22 40 0 0 0 0Z" fill={c1} stroke="rgba(0,0,0,0.05)" strokeWidth="0.4" />
              <path d="M0 0C0 0 -22 -40 -40 0C-22 40 0 0 0 0Z" fill={c1} stroke="rgba(0,0,0,0.05)" strokeWidth="0.4" />
              <path d="M0 0C0 0 25 -12 25 12C25 30 0 0 0 0Z" fill={c2} />
              <path d="M0 0C0 0 -25 -12 -25 12C-25 30 0 0 0 0Z" fill={c2} />
              <circle cx="0" cy="0" r="5" fill="#fbbf24" stroke="#d4af37" strokeWidth="0.8" />
            </g>
          );
      }
    };

    return (
      <g 
        transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${s})`} 
        opacity={phase > 0.05 ? 1 : 0}
        onMouseDown={(e) => { e.stopPropagation(); setDraggedId({id, type: 'flower'}); }}
        onClick={() => spawnPetal(x, y, colors)}
        style={{ cursor: 'move' }}
      >
        {renderFlower()}
      </g>
    );
  };

  const addBloom = useCallback((specificType?: FlowerType) => {
    if (flowers.length >= 150) return;
    const count = flowers.length;
    const angle = count * 137.5 * (Math.PI / 180);
    const radius = count === 0 ? 0 : 3 + (Math.sqrt(count) * 8);
    const x = 100 + Math.cos(angle) * radius;
    const y = 105 + Math.sin(angle) * radius * 0.75;

    const id = Math.random().toString(36).substr(2, 9);
    const flowerColors = activePalette.colors;

    const rand = Math.random();
    const type: FlowerType = specificType || (rand > 0.66 ? 'lily' : (rand > 0.33 ? 'rose' : 'orchid'));
    const scale = count === 0 ? 0.75 : 0.25 + Math.random() * 0.35;

    setFlowers(prev => [...prev, {
      id, x, y, scale,
      rotation: (Math.random() * 40) - 20,
      colors: flowerColors,
      isBlooming: true,
      phase: 0,
      breathOffset: Math.random() * Math.PI * 2,
      type: type
    }]);
  }, [flowers, activePalette]);

  const removeLastBloom = () => {
    setFlowers(prev => prev.slice(0, -1));
  };

  const randomizeLeaves = () => {
    const basePoint = { x: 100, y: 180 };
    const newLeaves: LeafInstance[] = [];
    const count = 6 + Math.floor(Math.random() * 5);
    const types: LeafType[] = ['blade', 'wispy', 'round', 'fern', 'willow'];
    
    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const rotation = (Math.random() * 180) - 90;
      const scale = 0.5 + Math.random() * 0.6;
      const color = undefined;
      
      newLeaves.push({
        id: `leaf-${i}-${Math.random()}`,
        x: basePoint.x, y: basePoint.y,
        rotation, scale, type, color
      });
    }
    setLeaves(newLeaves);
  };

  const aiCompose = (targetPalette?: typeof activePalette) => {
    const palette = targetPalette || activePalette;
    setActivePalette(palette);
    setFlowers([]);
    setLeaves([]);
    
    setTimeout(() => {
      const newFlowers: FlowerInstance[] = [];
      const flowerCount = 18 + Math.floor(Math.random() * 10);
      
      for (let i = 0; i < flowerCount; i++) {
        const angle = i * 137.5 * (Math.PI / 180);
        const radius = i === 0 ? 0 : 6 + (Math.sqrt(i) * 11);
        const x = 100 + Math.cos(angle) * radius;
        const y = 105 + Math.sin(angle) * radius * 0.75;
        
        const col = palette.colors;
        const rand = Math.random();
        const type: FlowerType = rand > 0.66 ? 'lily' : (rand > 0.33 ? 'rose' : 'orchid');
        
        newFlowers.push({
          id: `ai-f-${i}`,
          x, y,
          scale: 0.4 + Math.random() * 0.4,
          rotation: Math.random() * 360,
          colors: col,
          isBlooming: true,
          phase: 0,
          breathOffset: Math.random() * 10,
          type
        });
      }
      setFlowers(newFlowers);
      randomizeLeaves();
    }, 150);
  };

  const handleNext = () => {
    if (!svgRef.current) return;
    setIsProcessing(true);
    
    try {
      // Serialize current SVG state to a data URL
      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      const svgBase64 = btoa(unescape(encodeURIComponent(svgData)));
      const imageUrl = 'data:image/svg+xml;base64,' + svgBase64;

      onSave({
        id: Math.random().toString(36).substr(2, 9),
        url: imageUrl,
        prompt: `Custom arrangement: ${activePalette.name}`,
        timestamp: Date.now(),
        isBlackAndWhite: initialBW
      });
    } catch (err) {
      console.error("Error capturing bouquet:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col min-h-screen select-none font-serif-display text-zinc-900">
      <div className="w-full flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-[10px] uppercase tracking-[0.4em] border-b border-zinc-900 pb-1 hover:text-zinc-500 transition-all font-mono text-zinc-900">
          ← Exit
        </button>
        <div className="text-center">
          <h2 className="font-logo text-6xl md:text-8xl text-zinc-900 leading-tight">Floral Atelier</h2>
          <p className="text-[9px] uppercase tracking-[0.6em] text-zinc-400 mt-1 font-mono italic">Signature Collection • 2025</p>
        </div>
        <button onClick={onViewGarden} className="text-[10px] uppercase tracking-[0.4em] border-b border-zinc-900 pb-1 hover:text-zinc-500 transition-all font-mono text-zinc-900">
          Garden →
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 flex-1 items-stretch overflow-hidden">
        <div className="lg:w-96 flex flex-col gap-6 order-2 lg:order-1 overflow-y-auto pr-2 custom-scrollbar">
          <section className="bg-white/40 p-5 border border-zinc-100 rounded-sm">
            <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-zinc-500 mb-4 border-b border-zinc-50 pb-2">Signature Palettes</h3>
            <div className="space-y-6">
              {PALETTE_CATEGORIES.map(cat => (
                <div key={cat.category}>
                  <h4 className="text-[8px] uppercase tracking-[0.2em] font-bold text-zinc-400 mb-2">{cat.category}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.palettes.map(p => (
                      <div key={p.name} className="group relative">
                        <button 
                          onClick={() => {
                            setActivePalette(p);
                            setFlowers(prev => prev.map(f => ({ ...f, colors: p.colors })));
                          }}
                          className={`w-full flex flex-col items-center gap-1 p-2 border transition-all rounded-sm ${activePalette.name === p.name ? 'border-zinc-900 bg-zinc-50' : 'border-transparent hover:border-zinc-200'}`}
                        >
                          <div className="flex gap-1">
                            {p.colors.slice(0, 2).map(c => <div key={c} className="w-3 h-3 rounded-full border border-black/5" style={{ backgroundColor: c }} />)}
                          </div>
                          <span className="text-[7px] uppercase tracking-widest font-bold text-zinc-500 mt-1 font-mono text-center leading-tight">{p.name}</span>
                        </button>
                        <button 
                          onClick={() => aiCompose(p)}
                          className="absolute inset-0 bg-zinc-900/90 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center text-[7px] uppercase tracking-widest font-bold transition-opacity rounded-sm"
                        >
                          Quick Fill
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white/40 p-5 border border-zinc-100 rounded-sm">
            <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold mb-4 text-zinc-500 border-b border-zinc-50 pb-2">Canvas Tools</h3>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <button onClick={() => addBloom('rose')} className="flex flex-col items-center p-2 border border-zinc-200 hover:border-zinc-900 transition-all rounded-sm bg-white">
                <span className="text-[8px] uppercase tracking-widest font-mono text-zinc-600">Rose</span>
              </button>
              <button onClick={() => addBloom('lily')} className="flex flex-col items-center p-2 border border-zinc-200 hover:border-zinc-900 transition-all rounded-sm bg-white">
                <span className="text-[8px] uppercase tracking-widest font-mono text-zinc-600">Lily</span>
              </button>
              <button onClick={() => addBloom('orchid')} className="flex flex-col items-center p-2 border border-zinc-200 hover:border-zinc-900 transition-all rounded-sm bg-white">
                <span className="text-[8px] uppercase tracking-widest font-mono text-zinc-600">Orchid</span>
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => addBloom()} 
                  className="py-3 border border-zinc-900 text-zinc-900 text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-zinc-900 hover:text-white transition-all font-mono bg-white"
                >
                  + Bloom
                </button>
                <button 
                  onClick={randomizeLeaves} 
                  className="py-3 border border-zinc-900 text-zinc-900 text-[9px] uppercase tracking-[0.2em] font-bold hover:bg-zinc-900 hover:text-white transition-all font-mono bg-white"
                >
                  + Leaves
                </button>
              </div>
              <button 
                onClick={removeLastBloom} 
                className="w-full py-3 border border-zinc-400 text-zinc-500 text-[9px] uppercase tracking-[0.2em] font-bold hover:border-red-900 hover:text-red-900 transition-all font-mono bg-white"
              >
                Remove Last
              </button>
              <button 
                onClick={() => aiCompose()} 
                className="w-full py-4 border border-zinc-900 bg-zinc-900 text-white text-[10px] uppercase tracking-[0.4em] font-bold hover:bg-white hover:text-zinc-900 transition-all font-mono shadow-md"
              >
                AI Signature Mix ✨
              </button>
              <button onClick={() => {setFlowers([]); setLeaves([]);}} className="w-full py-1 text-zinc-400 hover:text-red-800 transition-colors text-[8px] uppercase tracking-[0.3em] font-mono">
                Clear Canvas
              </button>
            </div>
          </section>

          <div className="mt-auto pt-6 border-t border-zinc-100 space-y-4">
            <div className="text-center">
              <p className="text-[8px] uppercase tracking-[0.4em] text-zinc-400 font-mono mb-0.5">Selection Status</p>
              <p className="text-2xl font-logo text-zinc-900">{flowers.length} Curated Blooms</p>
            </div>
            <button
              onClick={handleNext}
              disabled={isProcessing || flowers.length === 0}
              className="w-full bg-[#9b2c2c] text-white py-5 uppercase tracking-[0.5em] text-[10px] font-bold hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl disabled:opacity-30 disabled:cursor-not-allowed font-mono"
            >
              {isProcessing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Next Step →'}
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col order-1 lg:order-2 min-h-0">
          <div 
            className="relative flex-1 bg-[#fffdf5] border border-zinc-100 shadow-inner overflow-hidden rounded-sm min-h-[400px] flex items-center justify-center"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="w-full h-full max-w-[600px] max-h-[600px] relative p-8">
              <svg ref={svgRef} viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl overflow-visible">
                <g filter="blur(35px)" opacity="0.2">
                   <circle cx="100" cy="110" r="75" fill={activePalette.colors[0]} />
                   <ellipse cx="100" cy="160" rx="95" ry="30" fill="#14532d" />
                </g>

                <g opacity="0.9">
                  {leaves.map(l => <LeafPrimitive key={l.id} {...l} />)}
                </g>

                <g>
                  {fallingPetals.map(p => (
                    <path 
                      key={p.id}
                      d="M0 0C4 0 8 4 8 8C4 8 0 4 0 0Z"
                      fill={p.color}
                      opacity={p.opacity}
                      transform={`translate(${p.x}, ${p.y}) rotate(${p.rotation}) scale(${p.size / 10})`}
                    />
                  ))}
                </g>

                <g>
                  {flowers.map(f => (
                    <FlowerPrimitive key={f.id} {...f} id={f.id} />
                  ))}
                </g>
              </svg>
            </div>
            
            <div className="absolute bottom-6 left-6 flex flex-col gap-1 text-zinc-300 pointer-events-none">
              <span className="text-[11px] uppercase tracking-[0.6em] italic font-serif-display">FestiveToken • Atelier V20</span>
              <div className="flex items-center gap-3">
                <span className="w-8 h-px bg-zinc-200"></span>
                <span className="text-[8px] uppercase tracking-[0.4em] font-mono">
                  {activePalette.name.toUpperCase()} ARRANGEMENT
                </span>
              </div>
            </div>
          </div>
          <div className="mt-6 text-[12px] uppercase tracking-[0.7em] text-zinc-400 text-center italic font-serif-display">
            "A balanced botanical cluster with precise spacing and curated color."
          </div>
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #9b2c2c; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default BouquetBuilder;
