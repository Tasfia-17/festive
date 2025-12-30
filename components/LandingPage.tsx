
import React, { useEffect, useState, useRef } from 'react';

interface LandingPageProps {
  onBuildBouquet: () => void;
  onBuildBlackAndWhite: () => void;
  onViewGarden: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onBuildBouquet, onBuildBlackAndWhite, onViewGarden }) => {
  const [sparkles, setSparkles] = useState<{ id: number; top: string; left: string; delay: string }[]>([]);
  const [petals, setPetals] = useState<{ id: number; left: string; delay: string; duration: string; size: string; color: string }[]>([]);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const frame = setInterval(() => setTime(prev => prev + 0.05), 50);
    return () => clearInterval(frame);
  }, []);

  useEffect(() => {
    const newSparkles = Array.from({ length: 15 }).map((_, i) => ({
      id: i, top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, delay: `${Math.random() * 5}s`
    }));
    setSparkles(newSparkles);

    const newPetals = Array.from({ length: 22 }).map((_, i) => ({
      id: i, left: `${Math.random() * 100}%`, delay: `-${Math.random() * 20}s`, duration: `${15 + Math.random() * 10}s`,
      size: `${10 + Math.random() * 12}px`, color: ['#9b2c2c', '#d4af37', '#f87171', '#fbbf24', '#f97316'][Math.floor(Math.random() * 5)]
    }));
    setPetals(newPetals);
  }, []);

  const Leaf = ({ x, y, rotation, scale }: any) => (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      <path d="M0 0 Q 12 -12 0 -24 Q -12 -12 0 0 Z" fill="#14532d" stroke="#064e3b" strokeWidth="1" />
      <path d="M0 0 L0 -20" stroke="#064e3b" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
      <path d="M0 -5 L5 -8" stroke="#064e3b" strokeWidth="0.4" />
      <path d="M0 -5 L-5 -8" stroke="#064e3b" strokeWidth="0.4" />
      <path d="M0 -10 L6 -14" stroke="#064e3b" strokeWidth="0.4" />
      <path d="M0 -10 L-6 -14" stroke="#064e3b" strokeWidth="0.4" />
    </g>
  );

  const Flower = ({ x, y, scale, rotation, color1, color2, color3, offset }: any) => {
    const breath = Math.sin(time + offset) * 0.05;
    // Periodic bloom cycle
    const bloom = 0.8 + Math.sin(time * 0.5 + offset) * 0.2;
    const s = scale * bloom + breath;

    return (
      <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${s})`} style={{ transition: 'transform 0.5s ease-out' }}>
        <path d="M0 0C0 0 20 -40 40 0C20 40 0 0 0 0Z" fill={color1} />
        <path d="M0 0C0 0 -20 -40 -40 0C-20 40 0 0 0 0Z" fill={color1} />
        <path d="M0 0C0 0 0 -40 20 -20C40 0 0 0 0 0Z" fill={color1} opacity="0.8" />
        <path d="M0 0C0 0 0 -40 -20 -20C-40 0 0 0 0 0Z" fill={color1} opacity="0.8" />
        <path d="M0 0C0 0 40 -10 40 10C40 30 0 0 0 0Z" fill={color2} />
        <path d="M0 0C0 0 -40 -10 -40 10C-40 30 0 0 0 0Z" fill={color2} />
        <path d="M0 0C0 0 20 10 10 30C0 40 0 0 0 0Z" fill={color3} />
        <path d="M0 0C0 0 -20 10 -10 30C0 40 0 0 0 0Z" fill={color3} />
        <circle cx="0" cy="0" r="7" fill="#fbbf24" />
      </g>
    );
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 overflow-hidden bg-[#fffdf5]">
      {petals.map(p => (
        <div key={p.id} className="petal animate-drift" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration, width: p.size, height: p.size, backgroundColor: p.color, borderRadius: '50% 0 50% 0', opacity: 0.4 }} />
      ))}
      {sparkles.map(s => (
        <div key={s.id} className="sparkle animate-sparkle" style={{ top: s.top, left: s.left, animationDelay: s.delay }} />
      ))}

      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-10 animate-float">
          <svg width="300" height="260" viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl overflow-visible">
            <Leaf x={80} y={135} rotation={50} scale={0.5} />
            <Leaf x={120} y={140} rotation={-40} scale={0.6} />
            <Leaf x={65} y={115} rotation={100} scale={0.4} />
            <Leaf x={145} y={120} rotation={-95} scale={0.45} />
            <Leaf x={100} y={150} rotation={10} scale={0.7} />

            <Flower x={100} y={100} scale={0.6} rotation={0} color1="#9b2c2c" color2="#c53030" color3="#e53e3e" offset={0} />
            <Flower x={75} y={85} scale={0.4} rotation={-15} color1="#f97316" color2="#ea580c" color3="#c2410c" offset={1} />
            <Flower x={125} y={85} scale={0.45} rotation={10} color1="#d4af37" color2="#b8932c" color3="#a38227" offset={2} />
            <Flower x={80} y={120} scale={0.35} rotation={-30} color1="#f87171" color2="#ef4444" color3="#dc2626" offset={1.5} />
            <Flower x={120} y={120} scale={0.4} rotation={20} color1="#fb923c" color2="#f97316" color3="#ea580c" offset={0.5} />
            <Flower x={105} y={70} scale={0.3} rotation={5} color1="#c53030" color2="#9b2c2c" color3="#801b1b" offset={2.5} />
            <Flower x={60} y={100} scale={0.3} rotation={-45} color1="#fbbf24" color2="#f59e0b" color3="#d97706" offset={1.8} />
            <Flower x={140} y={105} scale={0.35} rotation={35} color1="#9b2c2c" color2="#7f1d1d" color3="#450a0a" offset={0.3} />
            <Flower x={100} y={125} scale={0.3} rotation={180} color1="#ef4444" color2="#dc2626" color3="#991b1b" offset={2.1} />
          </svg>
        </div>

        <div className="overflow-hidden mb-2">
          <h1 className="text-7xl md:text-9xl font-logo text-zinc-900 select-none animate-pulse-gold">FestiveToken</h1>
        </div>

        <div className="space-y-2 mb-10 tracking-[0.4em] text-[10px] md:text-xs text-zinc-600 uppercase font-medium">
          <div className="flex items-center justify-center gap-4 opacity-0 animate-[fade-in_1s_ease-out_forwards_0.5s]">
            <span className="h-px w-8 bg-zinc-300"></span>
            <p>Cards • Blooms • Melodies</p>
            <span className="h-px w-8 bg-zinc-300"></span>
          </div>
          <p className="opacity-0 animate-[fade-in_1s_ease-out_forwards_1s] text-zinc-400">Curating Digital Elegance</p>
        </div>

        <div className="flex flex-col gap-6 w-full max-w-sm px-6 opacity-0 animate-[fade-in_1s_ease-out_forwards_1.5s]">
          <button onClick={onBuildBouquet} className="button-premium bg-[#9b2c2c] text-white py-5 px-10 uppercase tracking-[0.2em] text-xs font-bold shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all">
            Create Your Gift
          </button>
          <button onClick={onViewGarden} className="group flex items-center justify-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors py-2">
            <span className="text-[10px] uppercase tracking-widest border-b border-transparent group-hover:border-zinc-900 transition-all">The Gallery of Giving</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
