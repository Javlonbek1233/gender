import React, { useState } from "react";
import { BrewCustomization } from "../types";
import { soundscape } from "../utils/audio";
import { Coffee, Flame, Heart, Sparkles, Droplets, Check } from "lucide-react";

interface BeverageCreatorProps {
  onBrewSuccess: (brew: BrewCustomization & { name: string; sensoryStats: any }) => void;
  beverageImage: string;
}

const BASE_OPTIONS = [
  { id: "geisha", name: "High-Altitude Geisha Espresso", type: "coffee", desc: "Rare wild jasmine notes, crisp organic acidity.", aroma: 92, serenity: 75, floral: 90, boldness: 65 },
  { id: "coldbrew", name: "Charcoal-Roasted Cold Brew", type: "coffee", desc: "Slow steeped for 18 hours with rich, dark chocolate undertones.", aroma: 80, serenity: 85, floral: 35, boldness: 94 },
  { id: "lavender_tea", name: "Lavender-infused Herbal Infusion", type: "tea", desc: "Calming botanical lavender stems & decaf serenity.", aroma: 88, serenity: 98, floral: 94, boldness: 40 },
  { id: "matcha", name: "Ceremonial Stone-Ground Matcha", type: "tea", desc: "High grade organic shade-grown green tea from Uji.", aroma: 85, serenity: 90, floral: 55, boldness: 78 },
];

const SCENT_OPTIONS = [
  { id: "rose", name: "Damask Rose-Petal Spray", desc: "Adds fragile, high-note floral perfume.", aromaBoost: 12, serenityBoost: 5, floralBoost: 20 },
  { id: "lavender", name: "Charred Organic Lavender Stem", desc: "Earthy, calming botanical oil highlights.", aromaBoost: 10, serenityBoost: 15, floralBoost: 15 },
  { id: "chamomile", name: "Pressed Chamomile Flora Dust", desc: "Deeply warm honey-like sedative accents.", aromaBoost: 8, serenityBoost: 18, floralBoost: 12 },
  { id: "mint", name: "Crushed Forest Spearmint Mint", desc: "Zesty, stimulating, and purifying cool notes.", aromaBoost: 15, serenityBoost: -5, floralBoost: 5 },
];

const SWEETENER_OPTIONS = [
  { id: "none", name: "Pure Artisan (Unsweetened)", desc: "Allows natural single-origin coffee bean integrity to shine." },
  { id: "honey", name: "Raw Wildflower Honeycomb", desc: "Golden sweet floral energy from local hives." },
  { id: "maple", name: "Wood-fired Grade-A Maple Syrup", desc: "Deep, woody, rich caramelized forest notes." },
  { id: "vanilla", name: "Madagascar Bourbon Vanilla Scrape", desc: "Satin-smooth warmth, amplifying creaminess." },
];

export const BeverageCreator: React.FC<BeverageCreatorProps> = ({
  onBrewSuccess,
  beverageImage,
}) => {
  const [selectedBase, setSelectedBase] = useState(BASE_OPTIONS[0]);
  const [selectedScent, setSelectedScent] = useState(SCENT_OPTIONS[0]);
  const [selectedSweetener, setSelectedSweetener] = useState(SWEETENER_OPTIONS[0]);
  const [isBrewing, setIsBrewing] = useState(false);
  const [brewedCup, setBrewedCup] = useState<any | null>(null);

  // Compute stats on the fly
  const aroma = Math.min(100, selectedBase.aroma + selectedScent.aromaBoost);
  const serenity = Math.min(100, selectedBase.serenity + selectedScent.serenityBoost);
  const floral = Math.min(100, selectedBase.floral + selectedScent.floralBoost);
  const boldness = selectedBase.boldness;

  const handleBrew = () => {
    setIsBrewing(true);
    soundscape.init();
    
    // Play sound engine splash for feedback
    soundscape.triggerChime();

    // Settle cup brewing simulation
    setTimeout(() => {
      const generatedName = `${selectedScent.name.split(" ")[0]} ${selectedBase.name.replace("High-Altitude ", "").replace("Herbal ", "")}`;
      
      const stats = { aroma, serenity, floral, boldness };
      const newCup = {
        name: generatedName,
        base: selectedBase.name,
        scent: selectedScent.name,
        sweetener: selectedSweetener.name,
        stats,
      };

      setBrewedCup(newCup);
      setIsBrewing(false);
      
      // Let parent know
      onBrewSuccess({
        base: selectedBase.name,
        scent: selectedScent.name,
        sweetener: selectedSweetener.name,
        name: generatedName,
        sensoryStats: stats,
      });

      // Play soft dual chime to signal complete
      soundscape.triggerChime();
    }, 1800);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-stone-150 flex flex-col gap-6 md:gap-7 h-full">
      <div className="flex items-center gap-2">
        <span className="p-1.5 bg-amber-50 rounded-lg text-amber-700">
          <Coffee className="w-5 h-5 animate-pulse" />
        </span>
        <div>
          <h2 className="text-sm font-mono font-bold text-amber-800 tracking-wider uppercase">
            Artisanal Botanical Bar
          </h2>
          <p className="text-[11px] font-mono text-stone-500 uppercase">
            Handcraft your organic fuel
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Brewer Configuration Columns */}
        <div className="flex flex-col gap-4">
          {/* Base Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono font-semibold text-stone-500 tracking-wider uppercase">
              1. Choose Specialty Base
            </label>
            <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
              {BASE_OPTIONS.map((base) => (
                <button
                  key={base.id}
                  id={`base-opt-${base.id}`}
                  onClick={() => setSelectedBase(base)}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    selectedBase.id === base.id
                      ? "border-amber-600 bg-amber-50/20 text-amber-950"
                      : "border-stone-150 hover:bg-stone-50 text-stone-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-serif font-bold">{base.name}</span>
                    {selectedBase.id === base.id && <Check className="w-3.5 h-3.5 text-amber-700" />}
                  </div>
                  <span className="text-[10px] text-stone-500 line-clamp-1">{base.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scent Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono font-semibold text-stone-500 tracking-wider uppercase">
              2. Forest botanical infusion
            </label>
            <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
              {SCENT_OPTIONS.map((scent) => (
                <button
                  key={scent.id}
                  id={`scent-opt-${scent.id}`}
                  onClick={() => setSelectedScent(scent)}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    selectedScent.id === scent.id
                      ? "border-amber-600 bg-amber-50/20 text-amber-950"
                      : "border-stone-150 hover:bg-stone-50 text-stone-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-serif font-bold">{scent.name}</span>
                    {selectedScent.id === scent.id && <Check className="w-3.5 h-3.5 text-amber-700" />}
                  </div>
                  <span className="text-[10px] text-stone-500 line-clamp-1">{scent.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sweetener Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-mono font-semibold text-stone-500 tracking-wider uppercase">
              3. Organic Nectar
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SWEETENER_OPTIONS.map((sweet) => (
                <button
                  key={sweet.id}
                  id={`sweetener-opt-${sweet.id}`}
                  onClick={() => setSelectedSweetener(sweet)}
                  className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 text-xs transition-all cursor-pointer ${
                    selectedSweetener.id === sweet.id
                      ? "border-amber-600 bg-amber-50/20 text-amber-950"
                      : "border-stone-150 hover:bg-stone-50 text-stone-600"
                  }`}
                >
                  <span className="font-serif font-semibold line-clamp-1">{sweet.name.replace(" (Unsweetened)", "")}</span>
                  <span className="text-[8px] text-stone-400 uppercase tracking-tight line-clamp-1">{sweet.id}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Display Panel of the Brew */}
        <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-5 flex flex-col gap-4 sticky top-0">
          <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white border border-stone-150 shadow-inner">
            <img
              src={beverageImage}
              alt="Handcrafted Coffee"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all duration-700 ${isBrewing ? "blur-md scale-95 opacity-80" : ""}`}
            />
            {isBrewing && (
              <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-3 p-4">
                <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-mono tracking-widest text-amber-200 uppercase animate-pulse">
                  STEAM BREWING...
                </p>
                <p className="text-[10px] text-stone-300 text-center font-mono">
                  Extracting single-origin essence with natural botanical sprigs
                </p>
              </div>
            )}
            <div className="absolute bottom-3 right-3 bg-amber-900/80 text-amber-100 text-[10px] font-mono px-2.5 py-1 rounded-full shadow backdrop-blur-sm">
              PREMIUM ECO ORIGIN
            </div>
          </div>

          {/* Dynamic Sensory Dial */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[10px] font-mono font-semibold text-stone-500 uppercase tracking-wider">
              Calculated Cup Harmony
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                <div className="flex flex-col text-[11px]">
                  <span className="text-stone-400 uppercase font-mono text-[9px]">Aroma</span>
                  <span className="font-sans font-bold text-stone-800">{aroma}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <div className="flex flex-col text-[11px]">
                  <span className="text-stone-400 uppercase font-mono text-[9px]">Serenity</span>
                  <span className="font-sans font-bold text-stone-800">{serenity}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <div className="flex flex-col text-[11px]">
                  <span className="text-stone-400 uppercase font-mono text-[9px]">Floral</span>
                  <span className="font-sans font-bold text-stone-800">{floral}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-stone-700" />
                <div className="flex flex-col text-[11px]">
                  <span className="text-stone-400 uppercase font-mono text-[9px]">Boldness</span>
                  <span className="font-sans font-bold text-stone-800">{boldness}%</span>
                </div>
              </div>
            </div>
          </div>

          <button
            id="brew-cup-action-btn"
            disabled={isBrewing}
            onClick={handleBrew}
            className={`w-full py-3.5 rounded-xl font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
              isBrewing
                ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                : "bg-amber-800 hover:bg-amber-900 text-white shadow-md shadow-amber-900/10 active:scale-98"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>BREW ARTISANAL CUP</span>
          </button>
        </div>
      </div>

      {/* Crafted Cup Display Receipt card */}
      {brewedCup && (
        <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 flex flex-col gap-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-amber-700 font-bold tracking-widest uppercase">
              BREWED SUCCESS
            </span>
            <span className="text-[10px] font-mono text-stone-400 uppercase">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <h3 className="text-base font-serif font-bold text-amber-950 flex items-center gap-1.5">
            {brewedCup.name}
          </h3>
          <div className="text-xs text-stone-600 flex flex-col gap-1.5 leading-relaxed font-sans border-t border-amber-900/10 pt-2.5">
            <p>
              <strong className="font-mono text-[10px] text-amber-900 uppercase">Base:</strong> {brewedCup.base}
            </p>
            <p>
              <strong className="font-mono text-[10px] text-amber-900 uppercase">Mist Scent:</strong> {brewedCup.scent}
            </p>
            <p>
              <strong className="font-mono text-[10px] text-amber-900 uppercase">Nectar:</strong> {brewedCup.sweetener}
            </p>
          </div>
          <p className="text-[11px] text-amber-800/80 italic font-serif leading-relaxed mt-1">
            "A magnificent formulation. Take this hot cup, find your perfect wooden seating path, and sink into the soundscape of waterfalls and chimes."
          </p>
        </div>
      )}
    </div>
  );
};
