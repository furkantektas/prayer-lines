import React, { useEffect, useState } from 'react';

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center space-x-3 p-2 group">
    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}80` }} />
    <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest group-hover:text-white transition-colors">{label}</span>
  </div>
);

interface OverlayProps {
  isAutoRotate: boolean;
  onToggleRotate: () => void;
}

export const Overlay = ({ isAutoRotate, onToggleRotate }: OverlayProps) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10 font-sans">
      {/* Header */}
      <div className="flex flex-col items-start pointer-events-auto select-text">
        <div className="flex items-center gap-4">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">
            PRAYER LINES
            </h1>
            <button 
                onClick={() => setShowInfo(!showInfo)}
                className="w-6 h-6 rounded-full border border-white/20 text-white/50 hover:text-white hover:border-white flex items-center justify-center text-xs transition-all"
            >
                ?
            </button>
        </div>
        
        <div className="mt-4 max-w-md">
          <p className="text-gray-400 text-sm font-light leading-relaxed">
            Real-time visualization of Islamic prayer horizons moving across the globe.
          </p>
        </div>
      </div>

      {/* Clock */}
      <div className="absolute top-12 right-12 text-right hidden md:block pointer-events-auto select-text">
        <div className="text-3xl font-mono text-white font-light tracking-widest">
          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        <div className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em] mt-2">
          UTC {currentTime.toUTCString().split(' ')[4]}
        </div>
      </div>

      {/* Info Modal */}
      {showInfo && (
          <div className="absolute top-32 left-8 md:left-12 max-w-md bg-black/90 border border-white/10 p-6 text-white pointer-events-auto z-50 backdrop-blur-sm">
              <div className="space-y-6">
                  <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 mb-1">Why are Fajr & Isha circular?</h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                          These times are defined by the sun being 18° below the horizon. Near the poles in summer/winter, the sun may never drop that low (continuous twilight), creating a "twilight ring" instead of converging at the pole.
                      </p>
                  </div>
                  <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-orange-400 mb-1">Why is Asr curved?</h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                          Asr is determined by shadow length (Shadow = Object + Noon Shadow). Because shadow geometry changes rapidly with latitude, the line naturally curves. It is astronomically correct, unlike the straight Dhuhr line.
                      </p>
                  </div>
                  <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-yellow-200 mb-1">Why is Dhuhr straight?</h3>
                      <p className="text-xs text-gray-400 leading-relaxed">
                          Dhuhr is Solar Noon—the exact moment the sun crosses the meridian. Since this depends only on longitude, it forms a perfect straight line from North to South.
                      </p>
                  </div>
                  <button onClick={() => setShowInfo(false)} className="text-xs text-white underline opacity-50 hover:opacity-100">Close</button>
              </div>
          </div>
      )}

      {/* Footer & Controls */}
      <div className="flex flex-col-reverse md:flex-row items-end md:items-end justify-between w-full pointer-events-auto">
        
        {/* Controls */}
        <button 
            onClick={onToggleRotate}
            className="mt-4 md:mt-0 flex items-center space-x-3 px-4 py-2 bg-transparent border border-white/20 hover:bg-white/5 text-white text-[10px] uppercase tracking-widest transition-all"
        >
            <div className={`w-1.5 h-1.5 rounded-full ${isAutoRotate ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span>{isAutoRotate ? 'Rotate On' : 'Rotate Off'}</span>
        </button>

        {/* Legend */}
        <div className="flex flex-col">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1">
                <LegendItem color="#22d3ee" label="Fajr" />
                <LegendItem color="#fbbf24" label="Sunrise" />
                <LegendItem color="#fef08a" label="Dhuhr" />
                <LegendItem color="#f97316" label="Asr" />
                <LegendItem color="#ef4444" label="Maghrib" />
                <LegendItem color="#8b5cf6" label="Isha" />
            </div>
        </div>
      </div>
    </div>
  );
};