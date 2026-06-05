import React, { useState, useRef, useEffect } from "react";
import { Message, Recommendation, PresetNook } from "../types";
import { soundscape } from "../utils/audio";
import { Sparkles, Send, Brain, Bot, HelpCircle, Compass, Heart, ArrowRight } from "lucide-react";

interface SommelierChatProps {
  onSuggestNook: (nookId: string) => void;
  activeNook: PresetNook;
}

const MOODS = [
  { id: "contemplative", label: "Contemplative", emoji: "🧘" },
  { id: "exhausted", label: "Exhausted/Tired", emoji: "🥱" },
  { id: "creative", label: "Creative/Inspired", emoji: "🎨" },
  { id: "overwhelmed", label: "Flustered/Overwhelmed", emoji: "💆" },
];

const FLAVORS = [
  { id: "floral", label: "Bright & Floral", desc: "Lavender, jasmine, rose water" },
  { id: "roasted", label: "Rich & Roasted", desc: "Dark cocoa, nut, maple wood" },
  { id: "earthy", label: "Earthy & Grassy", desc: "Green tea, matcha, honeycomb" },
  { id: "citric", label: "Tangy & Zippy", desc: "Cardamom spice, mint, citrus zest" },
];

export const SommelierChat: React.FC<SommelierChatProps> = ({
  onSuggestNook,
  activeNook,
}) => {
  const [activeTab, setActiveTab] = useState<"chat" | "consult">("chat");

  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      role: "model",
      text: "Warm greetings, traveler. I am your Garden Sommelier and Botanical Concierge. Welcome to our glasshouse sanctuary. Tell me, how does your spirit feel today, or are you seeking a particular handcrafted brew to match your thoughts?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [userInput, setUserInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Consultation State
  const [selectedMood, setSelectedMood] = useState("");
  const [selectedFlavor, setSelectedFlavor] = useState("");
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isConsulting, setIsConsulting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Conversational API Call
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isSending) return;

    soundscape.init();
    const guestMsgText = userInput.trim();
    setUserInput("");

    // Create and append user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      text: guestMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsSending(true);

    try {
      // Map message log to server history format
      const historyPayload = messages.slice(-10).map((msg) => ({
        role: msg.role,
        text: msg.text,
      }));

      const res = await fetch("/api/sommelier/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: guestMsgText, history: historyPayload }),
      });

      const data = await res.json();
      if (res.ok && data.text) {
        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: "model",
            text: data.text,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        
        // Trigger a chime sound as the sommelier speaks
        soundscape.triggerChime();
      } else {
        throw new Error(data.error || "Could not generate guidance");
      }
    } catch (err: any) {
      console.error("Sommelier Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "model",
          text: `I apologize, but my connection list to the forest is fluctuating momentarily: "${err.message || "Network Timeout"}". Let's try resting our thoughts and speaking again in a brief second.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  // Consultation / Recommender API Call
  const handleConsult = async () => {
    if (!selectedMood || isConsulting) return;

    soundscape.init();
    setIsConsulting(true);
    setRecommendation(null);

    // Dynamic auditory cues during planning
    soundscape.triggerChime();

    try {
      const res = await fetch("/api/sommelier/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: selectedMood,
          flavorPreference: selectedFlavor,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setRecommendation(data);
        soundscape.triggerChime();
      } else {
        throw new Error(data.error || "The garden breeze returned empty");
      }
    } catch (err) {
      console.error("Sommelier Recommend error:", err);
      alert("The floral winds are highly dense right now. Let's try matching again.");
    } finally {
      setIsConsulting(false);
    }
  };

  // Teleport User to the suggested spot
  const handleTeleportToSeating = (spot: string) => {
    let lowerSpot = spot.toLowerCase();
    if (lowerSpot.includes("waterfall")) {
      onSuggestNook("waterfall");
    } else if (lowerSpot.includes("canopy") || lowerSpot.includes("glasshouse")) {
      onSuggestNook("canopy");
    } else {
      onSuggestNook("orchid");
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-stone-150 flex flex-col h-[520px]">
      {/* Sommelier Header Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-stone-150 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-emerald-100 rounded-lg text-emerald-800">
            <Bot className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-sm font-serif font-semibold text-stone-900 leading-none">
              Botanical Concierge
            </h3>
            <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">
              AI SOMMELIER ACTIVE
            </span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-stone-100 rounded-lg p-1 text-xs font-mono">
          <button
            onClick={() => setActiveTab("chat")}
            className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
              activeTab === "chat"
                ? "bg-white text-emerald-800 font-bold shadow-sm"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            SENSORY CHAT
          </button>
          <button
            onClick={() => setActiveTab("consult")}
            className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
              activeTab === "consult"
                ? "bg-white text-emerald-800 font-bold shadow-sm"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            MATCH MOOD
          </button>
        </div>
      </div>

      {/* TAB 1: Conversational Chat Panel */}
      {activeTab === "chat" && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Scrollable conversation logs */}
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3.5 mb-4 max-h-[340px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  msg.role === "user" ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl text-xs font-sans leading-relaxed ${
                    msg.role === "user"
                      ? "bg-emerald-800 text-emerald-50 rounded-br-none"
                      : "bg-stone-100/90 text-stone-800 rounded-bl-none border border-stone-200/40"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
                <span className="text-[9px] font-mono text-stone-400 mt-1 uppercase tracking-wider">
                  {msg.role === "user" ? "You" : "Sommelier"} • {msg.timestamp}
                </span>
              </div>
            ))}
            {isSending && (
              <div className="self-start flex flex-col items-start gap-1 p-2 max-w-[85%] bg-stone-50 border border-stone-200/50 rounded-2xl">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:100ms]" />
                  <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:200ms]" />
                  <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
                <span className="text-[9px] font-mono text-stone-400 uppercase tracking-widest lowercase">
                  Sommelier is brewing sensory advice...
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Form input */}
          <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-stone-100 pt-3 mt-auto">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask about botanical recipe origins, seating spots, floral teas..."
              className="flex-1 bg-stone-50 border border-stone-200/70 rounded-xl px-3 py-2.5 text-xs text-stone-800 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={!userInput.trim() || isSending}
              className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                userInput.trim() && !isSending
                  ? "bg-emerald-800 hover:bg-emerald-900 text-white"
                  : "bg-stone-150 text-stone-400 cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: Mood Recommender Portal */}
      {activeTab === "consult" && (
        <div className="flex flex-col flex-1 overflow-y-auto pr-1 gap-4">
          {!recommendation && (
            <div className="flex flex-col gap-4">
              {/* Mood picker */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono font-semibold text-stone-500 uppercase tracking-wider">
                  How is your spirit energy feeling?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {MOODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMood(m.id)}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all text-xs cursor-pointer ${
                        selectedMood === m.id
                          ? "border-emerald-700 bg-emerald-50/40 text-emerald-900"
                          : "border-stone-150 hover:bg-stone-50 text-stone-600"
                      }`}
                    >
                      <span className="text-lg">{m.emoji}</span>
                      <span className="font-serif font-bold">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Flavor Profile preferences */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono font-semibold text-stone-500 uppercase tracking-wider">
                  What sensory tastes calls to you?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FLAVORS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFlavor(f.id)}
                      className={`p-2 rounded-xl border flex flex-col text-left transition-all text-xs cursor-pointer ${
                        selectedFlavor === f.id
                          ? "border-emerald-700 bg-emerald-50/40 text-emerald-900"
                          : "border-stone-150 hover:bg-stone-50 text-stone-600"
                      }`}
                    >
                      <span className="font-serif font-bold text-stone-800">{f.label}</span>
                      <span className="text-[9px] text-stone-400 leading-tight">{f.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Consultation */}
              <button
                id="submit-consultation-btn"
                onClick={handleConsult}
                disabled={!selectedMood || isConsulting}
                className={`w-full py-3.5 rounded-xl font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all mt-2 ${
                  selectedMood && !isConsulting
                    ? "bg-emerald-800 hover:bg-emerald-900 text-white shadow-md shadow-emerald-900/10"
                    : "bg-stone-200 text-stone-400 cursor-not-allowed"
                }`}
              >
                {isConsulting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>DRAFTING BOTANICAL PRESCRIPTION...</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4" />
                    <span>ALCHEMIZE MOOD RECIPE</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Detailed Recommendation Presentation card */}
          {recommendation && (
            <div className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-4 flex flex-col gap-4 animate-scaleUp">
              {/* Header card info */}
              <div className="flex items-center justify-between border-b border-emerald-900/10 pb-2">
                <span className="text-[9px] font-mono font-bold text-emerald-800 tracking-widest uppercase flex items-center gap-1">
                  <Sparkles className="w-3" />
                  Your Sensory Blueprint
                </span>
                <span className="text-[9px] text-emerald-600 uppercase font-bold bg-emerald-100/50 px-2.5 py-0.5 rounded-full">
                  MATCHED
                </span>
              </div>

              {/* Prescribed Pair details */}
              <div className="flex flex-col gap-3">
                <p className="text-[10px] font-mono text-stone-400 uppercase leading-none">
                  Prescribed Pairing:
                </p>
                <div>
                  <h4 className="text-sm font-serif font-bold text-stone-900 leading-tight">
                    {recommendation.beverageName} + {recommendation.pastryName}
                  </h4>
                  <p className="text-[11px] text-stone-600 font-sans leading-relaxed mt-1 italic">
                    "{recommendation.beverageSensoryNotes}"
                  </p>
                  <p className="text-[11px] text-stone-600 font-sans leading-relaxed mt-1 italic">
                    <strong>Pastry Highlight:</strong> {recommendation.pastrySensoryNotes}
                  </p>
                </div>

                <div className="border-t border-emerald-900/10 pt-2.5">
                  <p className="text-[10px] font-mono text-emerald-800 font-bold uppercase leading-none mb-1">
                    Ideal Botanical Seating Coordinates:
                  </p>
                  <span className="text-xs font-serif font-bold text-emerald-950">
                    {recommendation.gardenSpot}
                  </span>
                  <p className="text-[11px] text-stone-600 font-sans leading-relaxed mt-1">
                    {recommendation.gardenSpotDescription}
                  </p>
                </div>
              </div>

              {/* Action buttons mapping */}
              <div className="flex gap-2 mt-2">
                <button
                  id="teleport-spot-btn"
                  onClick={() => handleTeleportToSeating(recommendation.gardenSpot)}
                  className="flex-1 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-mono text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <span>GO TO SUGGESTED SEATING</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  id="reset-consult-btn"
                  onClick={() => {
                    setRecommendation(null);
                    setSelectedMood("");
                    setSelectedFlavor("");
                  }}
                  className="px-3 py-2 border border-stone-200 hover:bg-stone-50 font-mono text-[11px] text-stone-500 rounded-lg cursor-pointer transition-colors"
                >
                  TRY RESET
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
