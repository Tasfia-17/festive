
import React, { useState, useEffect } from 'react';
import { Bouquet } from '../App';

interface CardEditorProps {
  bouquet: Bouquet;
  onBack: () => void;
  onFinish: () => void;
}

const CardEditor: React.FC<CardEditorProps> = ({ bouquet, onBack, onFinish }) => {
  const [surfaceColor, setSurfaceColor] = useState('#f5f2e9');
  const [noteColor, setNoteColor] = useState('#ffffff');
  const [isSharing, setIsSharing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [personalNote, setPersonalNote] = useState('A token of my appreciation for you...');
  const [petals, setPetals] = useState<{ id: number; left: string; top: string; delay: string; duration: string; size: string; color: string; rotation: string; opacity: number }[]>([]);

  const surfaceShades = [
    { name: 'Classic Parchment', color: '#f5f2e9' },
    { name: 'Soft Linen', color: '#f9f9f9' },
    { name: 'Muted Rose', color: '#f7eded' },
    { name: 'Antique Sage', color: '#edf2ed' },
    { name: 'Midnight Charcoal', color: '#2a2a2a' },
  ];

  useEffect(() => {
    const newPetals = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: `${Math.random() * 15}s`,
      duration: `${12 + Math.random() * 12}s`,
      size: `${2 + Math.random() * 8}px`,
      color: ['#9b2c2c', '#d4af37', '#f87171', '#fbbf24', '#f97316', '#7e22ce'][Math.floor(Math.random() * 6)],
      rotation: `${Math.random() * 360}deg`,
      opacity: 0.1 + Math.random() * 0.4
    }));
    setPetals(newPetals);
  }, []);

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSharing(true);
    
    // Detailed simulation of a digital dispatch
    setTimeout(() => {
      setIsSharing(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setShowEmailForm(false);
        setEmail('');
      }, 4000);
    }, 2500);
  };

  const isDark = surfaceColor === '#2a2a2a';

  return (
    <div className="min-h-screen flex flex-col items-center justify-start py-6 px-6 overflow-x-hidden transition-colors duration-1000" style={{ backgroundColor: surfaceColor }}>
      {/* App Branding */}
      <div className="mb-2 text-center animate-[fade-in_0.8s_ease-out]">
        <h1 className={`text-5xl md:text-7xl font-logo mb-1 animate-pulse-gold ${isDark ? 'text-white' : 'text-zinc-900'}`}>
          FestiveToken
        </h1>
        <p className={`text-[8px] md:text-[9px] uppercase tracking-[1.4em] font-mono ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
          The Digital Atelier
        </p>
      </div>

      {/* Main Composition Area */}
      <div className="relative w-full max-w-4xl flex flex-col items-center justify-center py-2 md:py-6">
        
        {/* Bouquet Visual - Optimized for visibility */}
        <div className="relative z-10 w-full max-w-lg h-[400px] md:h-[650px] flex flex-col items-center justify-start transform transition-all duration-1000">
          <img 
            src={bouquet.url} 
            alt="Custom Floral Arrangement" 
            className="w-full h-full object-contain object-top mix-blend-multiply opacity-95 drop-shadow-[0_45px_75px_rgba(0,0,0,0.15)] transition-transform duration-700"
            style={{ filter: isDark ? 'brightness(1.2) contrast(1.1)' : 'none' }}
          />

          {/* Note Card - Moved significantly lower (bottom-[-22%]) to clear the stems/leaves */}
          <div 
            className="absolute bottom-[-22%] left-1/2 -translate-x-1/2 z-30 w-[95%] max-w-sm aspect-[2/1.1] bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] rounded-sm p-6 md:p-10 flex flex-col items-center justify-center border border-zinc-100 transform rotate-[-0.5deg] hover:rotate-0 transition-all duration-500"
            style={{ backgroundColor: noteColor }}
          >
             <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 0.5px, transparent 0.5px)', backgroundSize: '12px 12px' }} />
             
             <textarea
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="Share a handwritten thought..."
                className="w-full bg-transparent border-none outline-none resize-none font-handwritten text-2xl md:text-4xl text-zinc-800 text-center leading-relaxed h-full placeholder-zinc-200"
                style={{ scrollbarWidth: 'none' }}
             />
             
             <div className="mt-4 flex items-center gap-4 w-full justify-center opacity-60">
                <span className="h-px flex-1 bg-zinc-200"></span>
                <span className="text-[7px] md:text-[9px] uppercase tracking-[0.5em] text-zinc-400 font-mono italic">
                  Botanical Sentiment
                </span>
                <span className="h-px flex-1 bg-zinc-200"></span>
             </div>
          </div>
        </div>

        {/* Dynamic Petal Layer */}
        <div className="absolute inset-0 pointer-events-none overflow-visible">
          {petals.map(p => (
            <div 
              key={p.id} 
              className="absolute pointer-events-none animate-drift"
              style={{ 
                left: p.left, 
                top: p.top,
                animationDelay: p.delay, 
                animationDuration: p.duration, 
                width: p.size, 
                height: p.size, 
                backgroundColor: p.color, 
                borderRadius: '60% 5% 60% 5%',
                transform: `rotate(${p.rotation})`,
                opacity: p.opacity,
                filter: 'blur(0.1px)',
                zIndex: p.top > '80%' ? 40 : 5
              }} 
            />
          ))}
        </div>

        {/* Foundation Shadow */}
        <div className="absolute bottom-[-60px] w-4/5 h-24 bg-black/5 blur-[100px] rounded-[100%] z-0" />
      </div>

      {/* Control & Dispatch Panel */}
      <div className="mt-48 md:mt-56 w-full max-w-sm flex flex-col gap-12 relative z-50">
        
        {/* Surface Palette Selection */}
        <div className="flex flex-col items-center gap-4">
          <p className={`text-[9px] uppercase tracking-widest font-mono font-bold ${isDark ? 'text-zinc-600' : 'text-zinc-400'}`}>Composition Surface</p>
          <div className="flex justify-center gap-5">
            {surfaceShades.map((shade) => (
              <button
                key={shade.name}
                onClick={() => setSurfaceColor(shade.color)}
                title={shade.name}
                className={`w-9 h-9 rounded-full border shadow-md transition-all transform hover:scale-125 ${surfaceColor === shade.color ? 'ring-2 ring-zinc-900 ring-offset-4 border-zinc-900' : 'border-black/5 opacity-50 hover:opacity-100'}`}
                style={{ backgroundColor: shade.color }}
              />
            ))}
          </div>
        </div>

        {/* Delivery Workflow */}
        <div className="space-y-4">
          {isSuccess ? (
            <div className="w-full bg-emerald-50 border-2 border-emerald-100 p-8 text-center animate-in zoom-in duration-500 shadow-lg">
              <p className="text-emerald-800 text-[12px] uppercase tracking-widest font-black font-mono">Digital Signature Sent</p>
              <p className="text-emerald-600 text-[9px] uppercase tracking-widest mt-2 font-mono">The token is now in flight to {email}</p>
              <div className="mt-4 h-1 w-full bg-emerald-100 overflow-hidden">
                <div className="h-full bg-emerald-500 animate-[progress_4s_linear]" />
              </div>
            </div>
          ) : !showEmailForm ? (
            <button 
              onClick={() => setShowEmailForm(true)}
              className="w-full bg-zinc-900 text-white py-6 text-[12px] uppercase tracking-[0.5em] font-black hover:bg-black transition-all shadow-xl active:scale-95 button-premium"
            >
              Dispatch Digital Gift
            </button>
          ) : (
            <form onSubmit={handleSendEmail} className="space-y-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <div className="relative">
                <input 
                  type="email" 
                  required
                  placeholder="Recipient's Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border-2 border-zinc-200 p-6 text-xs font-mono outline-none focus:border-zinc-900 transition-colors shadow-sm text-zinc-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <button 
                    type="submit"
                    disabled={isSharing}
                    className="bg-zinc-900 text-white py-5 text-[11px] uppercase tracking-widest font-black hover:bg-black transition-all shadow-lg disabled:bg-zinc-300 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    {isSharing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                        Dispatching
                      </>
                    ) : 'Confirm Send'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowEmailForm(false)}
                    className="bg-white border-2 border-zinc-100 text-zinc-500 py-5 text-[11px] uppercase tracking-widest font-bold hover:bg-zinc-50 transition-all shadow-md"
                  >
                    Cancel
                  </button>
              </div>
              <p className="text-[8px] text-zinc-400 text-center uppercase tracking-widest font-mono">Note: This is a digital simulation of delivery</p>
            </form>
          )}

          <button 
            onClick={onBack}
            className={`w-full py-4 text-[10px] uppercase tracking-[0.6em] font-black transition-all text-center border-b-2 border-transparent hover:border-zinc-400 ${isDark ? 'text-zinc-600 hover:text-white' : 'text-zinc-300 hover:text-zinc-900'}`}
          >
            ← Back to Atelier
          </button>
        </div>
      </div>

      <div className={`mt-24 text-[9px] uppercase tracking-[1em] font-mono text-center pb-16 font-bold ${isDark ? 'text-zinc-800' : 'text-zinc-200'}`}>
        MMXXV • FestiveToken Collective
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default CardEditor;
