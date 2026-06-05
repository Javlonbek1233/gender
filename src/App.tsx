import { useState } from "react";
import { PresetNook } from "./types";
import { NookSelector } from "./components/NookSelector";
import { BeverageCreator } from "./components/BeverageCreator";
import { SommelierChat } from "./components/SommelierChat";
import { GuestJournal } from "./components/GuestJournal";

import heroImg from "./assets/images/cafe_hero_1780653721007.png";
import coffeeImg from "./assets/images/cafe_coffee_1780653745721.png";
import nookImg from "./assets/images/cafe_nook_1780653766590.png";

import { Flower, Compass, BookOpen, Coffee, Sliders, Sunset } from "lucide-react";

export default function App() {
  // Preset data structures for the organic paths
  const nooks: PresetNook[] = [
    {
      id: "waterfall",
      name: "The Limestone Waterfall Path",
      description: "Tucked away alongside a sparkling, wet limestone waterfall and river stone benches. Fresh air mist sprays gently through green climbing ivy and mosses, supplying an ideal sanctuary for deep rest and mental clarity.",
      imagePath: nookImg,
      ambiance: "Hydrating, negative-ion air mist with rushing stone waterfalls",
      color: "from-teal-90 to-emerald-95",
    },
    {
      id: "canopy",
      name: "The High Canopy Glasshouse",
      description: "Nesting under an expansive, handcrafted timber vault and double-glazed solar shielding where majestic tree boughs weave through the ceiling. Bright, natural, warm sunlight filters through swaying leaves.",
      imagePath: heroImg,
      ambiance: "Warm filtering sunlight, soft pine wind whistles",
      color: "from-stone-90 to-emerald-95",
    },
    {
      id: "orchid",
      name: "The Orchid Bloom Hearth",
      description: "Cozy leather outdoor seats nested close to our warm stone single-origin coffee workbench. Surrounded by blooming tropical orchids, garden hydrangeas, and sweet climbing honeysuckle vines.",
      imagePath: coffeeImg,
      ambiance: "Intense aroma of organic Geisha espresso, mild wind chimes",
      color: "from-amber-90 to-emerald-95",
    },
  ];

  const [activeNook, setActiveNook] = useState<PresetNook>(nooks[0]);
  const [activeTab, setActiveTab] = useState<"brew" | "ai" | "journal">("brew");

  // Teleport matching suggest nook from the AI Sommelier
  const handleTeleportFromSommelier = (nookId: string) => {
    const found = nooks.find((n) => n.id === nookId);
    if (found) {
      setActiveNook(found);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-start px-4 py-6 md:py-8 select-none font-sans overflow-x-hidden antialiased">
      {/* Container Wrap (Max wide with bento layouts) */}
      <div className="max-w-6xl w-full mx-auto flex flex-col gap-6 md:gap-7">
        
        {/* Core Architectural Header (Elegant branding line, zero telemetry) */}
        <header className="flex flex-col sm:flex-row items-center justify-between border-b border-stone-250 pb-5 gap-3.5">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
            <div className="flex items-center gap-2">
              <span className="p-1 font-mono text-emerald-800 bg-emerald-100 rounded">
                <Flower className="w-5 h-5 animate-pulse" />
              </span>
              <h1 className="text-xl md:text-2xl font-serif font-semibold text-stone-800 tracking-tight">
                Garden Cafe
              </h1>
            </div>
            <p className="text-[10px] font-mono font-medium text-stone-500 uppercase tracking-widest leading-none">
              Luxury Eco-Friendly Botanical Sanctuary
            </p>
          </div>

          {/* Natural time status / ambient cue */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-white border border-stone-200 rounded-full text-[10px] font-mono text-stone-500 shadow-sm">
            <Sunset className="w-3.5 h-3.5 text-amber-500 animate-[pulse_2s_infinite]" />
            <span className="uppercase">VIRTUAL WEATHER: SUN-DAPPLED FORESTS • UTC 10:01</span>
          </div>
        </header>

        {/* Dynamic Bento Board Grids */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
          
          {/* COLUMN 1 (LG cols 5): Scenic Viewer & Sound Synthesizer */}
          <section className="lg:col-span-5 h-full">
            <NookSelector
              activeNook={activeNook}
              onNookChange={setActiveNook}
              nooks={nooks}
            />
          </section>

          {/* COLUMN 2 (LG cols 7): Primary Interactive Deck */}
          <section className="lg:col-span-7 flex flex-col gap-5 h-full">
            
            {/* Interactive Section Switcher Menu */}
            <div className="bg-white/80 backdrop-blur-md border border-stone-200/80 p-2 rounded-2xl flex gap-1.5 shadow-sm text-xs font-mono">
              <button
                onClick={() => setActiveTab("brew")}
                className={`flex-1 py-3 px-2 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "brew"
                    ? "bg-amber-800 text-white font-bold shadow-md shadow-amber-900/10"
                    : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                }`}
              >
                <Coffee className="w-4 h-4" />
                <span className="hidden sm:inline">BOTANICAL BREWERY</span>
                <span className="sm:hidden">BREW</span>
              </button>

              <button
                onClick={() => setActiveTab("ai")}
                className={`flex-1 py-3 px-2 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "ai"
                    ? "bg-emerald-800 text-white font-bold shadow-md shadow-emerald-900/10"
                    : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                }`}
              >
                <Compass className="w-4 h-4 animate-spin-slow" />
                <span className="hidden sm:inline">GARDEN SOMMELIER</span>
                <span className="sm:hidden">AI MATCH</span>
              </button>

              <button
                onClick={() => setActiveTab("journal")}
                className={`flex-1 py-3 px-2 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === "journal"
                    ? "bg-stone-800 text-white font-bold shadow-md shadow-stone-900/10"
                    : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">SANCTUARY JOURNAL</span>
                <span className="sm:hidden">SCROLLS</span>
              </button>
            </div>

            {/* Swappable Deck Contents */}
            <div className="flex-1 min-h-[500px]">
              {activeTab === "brew" && (
                <BeverageCreator
                  onBrewSuccess={() => {}}
                  beverageImage={coffeeImg}
                />
              )}

              {activeTab === "ai" && (
                <SommelierChat
                  onSuggestNook={handleTeleportFromSommelier}
                  activeNook={activeNook}
                />
              )}

              {activeTab === "journal" && (
                <GuestJournal currentSpotName={activeNook.name} />
              )}
            </div>

          </section>

        </main>

        {/* Quiet, humble botanical legend footer */}
        <footer className="mt-4 border-t border-stone-200/60 pt-4 flex items-center justify-center text-center">
          <p className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">
            CO2 NEUTRAL GLASS ARCHITECTURE • PROMOTED BY COGNITIVE WELLNESS FOUNDATIONS • NO CAFE COOKIES SHARED
          </p>
        </footer>

      </div>
    </div>
  );
}
