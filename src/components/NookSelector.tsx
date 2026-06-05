import React, { useState, useEffect } from "react";
import { soundscape } from "../utils/audio";
import { PresetNook } from "../types";
import { Volume2, VolumeX, Sparkles, Navigation, MapPin } from "lucide-react";

interface NookSelectorProps {
  activeNook: PresetNook;
  onNookChange: (nook: PresetNook) => void;
  nooks: PresetNook[];
}

export const NookSelector: React.FC<NookSelectorProps> = ({
  activeNook,
  onNookChange,
  nooks,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [waterfallVol, setWaterfallVol] = useState(50);
  const [windVol, setWindVol] = useState(40);
  const [chimeVol, setChimeVol] = useState(50);

  // Synchronize audio synthesis state on play toggle
  const togglePlayAmbiance = () => {
    if (isPlaying) {
      soundscape.stop();
      setIsPlaying(false);
    } else {
      soundscape.init();
      soundscape.updateWaterfallVolume(waterfallVol / 100);
      soundscape.updateWindVolume(windVol / 100);
      soundscape.updateChimeVolume(chimeVol / 100);
      soundscape.start();
      setIsPlaying(true);
      
      // Trigger an immediate beautiful chime to acknowledge start
      soundscape.triggerChime();
    }
  };

  // Synchronize slider changes with our web audio engine
  useEffect(() => {
    if (isPlaying) {
      soundscape.updateWaterfallVolume(waterfallVol / 100);
    }
  }, [waterfallVol, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      soundscape.updateWindVolume(windVol / 100);
    }
  }, [windVol, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      soundscape.updateChimeVolume(chimeVol / 100);
    }
  }, [chimeVol, isPlaying]);

  // Safe cleanup on component unmount
  useEffect(() => {
    return () => {
      soundscape.stop();
    };
  }, []);

  // Adapt the synthesizer mixes slightly depending on which nook the user walking into!
  const handleNookWalk = (nook: PresetNook) => {
    onNookChange(nook);
    
    // Smoothly shift synthesizer volumes to match the nook's sensory focus!
    if (nook.id === "waterfall") {
      setWaterfallVol(75);
      setWindVol(30);
    } else if (nook.id === "canopy") {
      setWaterfallVol(25);
      setWindVol(70);
    } else {
      setWaterfallVol(40);
      setWindVol(45);
    }

    if (isPlaying) {
      // Trigger a sparkling chime as a transition cue
      soundscape.triggerChime();
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-stone-150 flex flex-col gap-6 md:gap-8 h-full transition-all duration-300">
      {/* Active Nook Visual Display */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-50 rounded-lg text-emerald-700">
              <MapPin className="w-5 h-5" id="pin-icon" />
            </span>
            <span className="text-xs font-mono font-medium text-emerald-800 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full">
              {activeNook.name}
            </span>
          </div>
          
          <button
            id="toggle-audio-btn"
            onClick={togglePlayAmbiance}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-medium transition-all duration-300 cursor-pointer ${
              isPlaying
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200"
                : "bg-stone-100 hover:bg-stone-200 text-stone-600"
            }`}
          >
            {isPlaying ? (
              <>
                <Volume2 className="w-4 h-4 animate-pulse" />
                <span>SOUNDSCAPE ACTIVE</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span>PLAY SOUNDSCAPE</span>
              </>
            )}
          </button>
        </div>

        {/* Photorealistic Canvas Preview */}
        <div className="relative overflow-hidden rounded-2xl group border border-stone-200/60 aspect-[16/10] bg-stone-100">
          <img
            src={activeNook.imagePath}
            alt={activeNook.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-stone-900/10 to-transparent flex flex-col justify-end p-5">
            <h3 className="text-lg font-serif font-semibold text-white tracking-wide">
              {activeNook.name}
            </h3>
            <p className="text-xs text-stone-200 font-sans tracking-tight line-clamp-1">
              {activeNook.ambiance}
            </p>
          </div>
          
          {isPlaying && (
            <div className="absolute top-3 right-3 flex gap-1">
              <span className="w-1.5 h-3 bg-emerald-400 rounded-full animate-[bounce_1s_infinite_100ms]" />
              <span className="w-1.5 h-3 bg-emerald-400 rounded-full animate-[bounce_1s_infinite_300ms]" />
              <span className="w-1.5 h-3 bg-emerald-400 rounded-full animate-[bounce_1s_infinite_500ms]" />
            </div>
          )}
        </div>

        {/* Narrative description */}
        <p className="text-sm text-stone-600 leading-relaxed font-sans italic">
          "{activeNook.description}"
        </p>
      </div>

      {/* Sonic Sanctuary Mixing Panel */}
      <div className="bg-stone-50/70 border border-stone-150 rounded-2xl p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono font-semibold text-stone-700 tracking-wider flex items-center gap-1.5 uppercase">
            <Volume2 className="w-4 h-4 text-stone-500" />
            Ambiance Synthesis
          </h4>
          <button
            id="trigger-chime-btn"
            onClick={() => {
              soundscape.init();
              soundscape.triggerChime();
            }}
            className="text-[10px] font-mono text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/50 px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3" />
            RING CHIMES MANUALLY
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {/* Waterfall Rushing Noise Slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[11px] font-mono text-stone-500">
              <span>Waterfall Falls</span>
              <span>{waterfallVol}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={waterfallVol}
              onChange={(e) => setWaterfallVol(Number(e.target.value))}
              disabled={!isPlaying}
              className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 disabled:opacity-40"
            />
          </div>

          {/* Wind Rushing Noise Slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[11px] font-mono text-stone-500">
              <span>Forest Canopy Wind</span>
              <span>{windVol}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={windVol}
              onChange={(e) => setWindVol(Number(e.target.value))}
              disabled={!isPlaying}
              className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 disabled:opacity-40"
            />
          </div>

          {/* Chime Vol Slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[11px] font-mono text-stone-500">
              <span>Wind Chime Resonance</span>
              <span>{chimeVol}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={chimeVol}
              onChange={(e) => setChimeVol(Number(e.target.value))}
              className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
        </div>

        {!isPlaying && (
          <p className="text-[10px] font-mono text-stone-400 text-center animate-pulse">
            * Tap "PLAY SOUNDSCAPE" above to activate live sound generation *
          </p>
        )}
      </div>

      {/* Walkway Navigation Grid */}
      <div className="flex flex-col gap-3 mt-auto">
        <h4 className="text-xs font-mono font-semibold text-stone-700 tracking-wider flex items-center gap-1.5 uppercase">
          <Navigation className="w-4 h-4 text-stone-500 animate-pulse" />
          Wooden Pathways (Select Spot)
        </h4>
        <div className="grid grid-cols-3 gap-2.5">
          {nooks.map((nook) => (
            <button
              key={nook.id}
              onClick={() => handleNookWalk(nook)}
              id={`nook-nav-btn-${nook.id}`}
              className={`p-3 rounded-xl border flex flex-col gap-1.5 text-left transition-all duration-300 cursor-pointer ${
                activeNook.id === nook.id
                  ? "border-emerald-600 bg-emerald-50/50 text-emerald-950 shadow-sm"
                  : "border-stone-200 bg-stone-200/10 text-stone-600 hover:bg-stone-50 hover:border-stone-300"
              }`}
            >
              <div className="w-full aspect-[4/3] rounded-md overflow-hidden bg-stone-100 hidden sm:block">
                <img
                  src={nook.imagePath}
                  alt={nook.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs font-medium font-serif line-clamp-1 sm:mt-1">
                {nook.name}
              </span>
              <span className="text-[9px] font-mono text-stone-500 uppercase tracking-widest line-clamp-1">
                {nook.id}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
