import React, { useState, useEffect } from "react";
import { JournalEntry } from "../types";
import { BookOpen, Book, Trash2, Plus, PenTool, CheckCircle } from "lucide-react";
import { soundscape } from "../utils/audio";

interface GuestJournalProps {
  currentSpotName: string;
}

export const GuestJournal: React.FC<GuestJournalProps> = ({ currentSpotName }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeEntry, setActiveEntry] = useState<JournalEntry | null>(null);
  const [editorTitle, setEditorTitle] = useState("");
  const [editorContent, setEditorContent] = useState("");
  const [editorMood, setEditorMood] = useState("Calm");
  const [saveBanner, setSaveBanner] = useState(false);

  // Load entries on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("garden_cafe_journal_entries");
      if (stored) {
        const parsed = JSON.parse(stored);
        setEntries(parsed);
        if (parsed.length > 0) {
          setActiveEntry(parsed[0]);
          setEditorTitle(parsed[0].title);
          setEditorContent(parsed[0].content);
          setEditorMood(parsed[0].mood);
        }
      } else {
        // Hydrate with an initial beautiful welcome note
        const welcome: JournalEntry = {
          id: "welcome-note",
          title: "Thoughts Under the Canopy",
          content: "I sat beside the limestone water trickle today, drinking a Lavender-scented Cardamom Latte. The warm rays of sunlight danced through the high glass arches. The gentle swaying leaves make the mind feel truly at rest...\n\n- Welcome to the Garden Cafe Journal, your private sanctuary scratchpad.",
          timestamp: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
          mood: "Satori",
          spot: "The Canopy Greenhouse",
        };
        setEntries([welcome]);
        setActiveEntry(welcome);
        setEditorTitle(welcome.title);
        setEditorContent(welcome.content);
        setEditorMood(welcome.mood);
      }
    } catch (e) {
      console.error("Failed to load local storage journal values:", e);
    }
  }, []);

  // Save changes to Active Entry dynamically
  const handleSave = () => {
    if (!activeEntry) return;

    soundscape.init();
    soundscape.triggerChime();

    const updated = entries.map((entry) => {
      if (entry.id === activeEntry.id) {
        return {
          ...entry,
          title: editorTitle || "Untitled Scribble",
          content: editorContent,
          mood: editorMood,
          spot: currentSpotName,
        };
      }
      return entry;
    });

    setEntries(updated);
    localStorage.setItem("garden_cafe_journal_entries", JSON.stringify(updated));
    
    // Select the newly saved entry as active
    const savedEntry = updated.find((e) => e.id === activeEntry.id);
    if (savedEntry) {
      setActiveEntry(savedEntry);
    }

    setSaveBanner(true);
    setTimeout(() => setSaveBanner(false), 2000);
  };

  // Create clean new entry
  const handleCreateNew = () => {
    soundscape.init();
    soundscape.triggerChime();

    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}`,
      title: "New Garden Thoughts",
      content: "",
      timestamp: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      mood: "Calm",
      spot: currentSpotName,
    };

    const newEntries = [newEntry, ...entries];
    setEntries(newEntries);
    localStorage.setItem("garden_cafe_journal_entries", JSON.stringify(newEntries));
    setActiveEntry(newEntry);
    setEditorTitle(newEntry.title);
    setEditorContent(newEntry.content);
    setEditorMood(newEntry.mood);
  };

  // Delete active entry safely
  const handleDeleteEntry = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const verified = confirm("Are you sure you want to release these words back to the forest floor?");
    if (!verified) return;

    soundscape.init();
    soundscape.triggerChime();

    const filtered = entries.filter((entry) => entry.id !== id);
    setEntries(filtered);
    localStorage.setItem("garden_cafe_journal_entries", JSON.stringify(filtered));

    if (filtered.length > 0) {
      setActiveEntry(filtered[0]);
      setEditorTitle(filtered[0].title);
      setEditorContent(filtered[0].content);
      setEditorMood(filtered[0].mood);
    } else {
      setActiveEntry(null);
      setEditorTitle("");
      setEditorContent("");
      setEditorMood("Serene");
    }
  };

  // Choose a sidebar entry to edit
  const selectEntry = (entry: JournalEntry) => {
    setActiveEntry(entry);
    setEditorTitle(entry.title);
    setEditorContent(entry.content);
    setEditorMood(entry.mood);
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-stone-150 flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-emerald-50 rounded-lg text-emerald-800">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-sm font-mono font-bold text-emerald-800 tracking-wider uppercase">
              Sanctuary Journal
            </h2>
            <p className="text-[11px] font-mono text-stone-500 uppercase">
              Release thought weights to air
            </p>
          </div>
        </div>

        <button
          onClick={handleCreateNew}
          id="add-entry-btn"
          className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-950 text-white font-mono text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-transform duration-300"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>NEW SCROLL</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 items-stretch min-h-[300px]">
        {/* Left column: scroll logs sidebar */}
        <div className="md:col-span-4 border-r border-stone-200/50 pr-4 flex flex-col gap-2 max-h-[360px] overflow-y-auto">
          {entries.length === 0 ? (
            <div className="text-center text-stone-400 py-8 text-xs font-mono">
              The journal stack is clean. Click "NEW SCROLL" to begin.
            </div>
          ) : (
            entries.map((entry) => (
              <button
                key={entry.id}
                id={`journal-tab-${entry.id}`}
                onClick={() => selectEntry(entry)}
                className={`p-3 rounded-xl text-left flex flex-col gap-1 transition-all cursor-pointer border ${
                  activeEntry?.id === entry.id
                    ? "border-emerald-600 bg-emerald-50/35 text-emerald-950"
                    : "border-transparent hover:bg-stone-50 text-stone-600"
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-serif font-bold line-clamp-1">{entry.title}</span>
                  <button
                    onClick={(e) => handleDeleteEntry(entry.id, e)}
                    id={`delete-btn-${entry.id}`}
                    className="p-1 text-stone-400 hover:text-rose-600 rounded"
                    title="Delete thoughts"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[9px] font-mono text-stone-400">
                  {entry.timestamp} • {entry.mood}
                </span>
                <span className="text-[10px] text-stone-500 line-clamp-1 italic">
                  @{entry.spot.replace("The ", "")}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Right column: Editor canvas */}
        <div className="md:col-span-8 flex flex-col gap-4">
          {activeEntry ? (
            <div className="flex flex-col gap-3 flex-1">
              <div className="grid grid-cols-2 gap-3">
                {/* Title */}
                <input
                  type="text"
                  value={editorTitle}
                  onChange={(e) => setEditorTitle(e.target.value)}
                  placeholder="Give name to thoughts..."
                  className="bg-transparent border-b border-stone-200 text-sm font-serif font-bold text-stone-800 py-1 focus:outline-none focus:border-emerald-600"
                />

                {/* Mood Tag */}
                <select
                  value={editorMood}
                  onChange={(e) => setEditorMood(e.target.value)}
                  className="bg-stone-50 border border-stone-200/80 rounded-lg text-xs font-mono text-stone-600 px-3.5 py-1 focus:outline-none"
                >
                  <option value="Calm">🧘 Calm Spirit</option>
                  <option value="Satori">🌸 Satori Enlightened</option>
                  <option value="Grateful">🌾 Deep Gratitude</option>
                  <option value="Wanderer">🍃 Leaf Wanderer</option>
                  <option value="Melancholy">🌧️ Safe Solitude</option>
                </select>
              </div>

              {/* Textarea */}
              <textarea
                value={editorContent}
                onChange={(e) => setEditorContent(e.target.value)}
                placeholder="Let your words fall freely like maple leaves... your thoughts stay totally private in your browser."
                className="flex-1 min-h-[160px] bg-stone-50/50 p-4 rounded-xl border border-stone-150 text-xs text-stone-700 leading-relaxed font-sans placeholder-stone-400 focus:outline-none focus:border-emerald-600"
              />

              <div className="flex items-center justify-between mt-auto">
                <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1 italic">
                  <PenTool className="w-3.5 h-3.5" />
                  Writing from spot: {currentSpotName}
                </span>

                <div className="flex items-center gap-2">
                  {saveBanner && (
                    <span className="text-[10px] font-mono text-emerald-700 font-bold flex items-center gap-1 animate-fadeIn bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-3 h-3" />
                      WORDS PERSISTED
                    </span>
                  )}
                  <button
                    id="save-journal-btn"
                    onClick={handleSave}
                    className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-mono text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer shadow-md shadow-emerald-950/10 active:transform active:scale-98"
                  >
                    <span>PERSIST WORDS</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-stone-200 rounded-2xl bg-stone-50/50 text-stone-500">
              <PenTool className="w-8 h-8 text-stone-300 mb-2 animate-bounce" />
              <p className="text-xs font-serif font-bold text-stone-800">Your Slate is Clear</p>
              <p className="text-[10px] font-mono text-stone-400 mt-1 max-w-[200px]">
                Initiate a "NEW SCROLL" above to start channeling words.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
