import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint 1: Conversational Chat with the Garden Sommelier
app.post("/api/sommelier/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Standard instruction for the conversational mode
    const systemInstruction = 
      "You are the resident Garden Sommelier and Botanical Concierge at the 'Garden Cafe'—a premium, " +
      "eco-friendly glasshouse sanctuary surrounded by lush tropical greenery, colorful flowers, small waterfalls, " +
      "and wooden pathways. You are warm, serene, and deeply knowledgeable about organic specialty coffees, " +
      "botanical infusions, floral baked pastries, and the peaceful sensory nooks within the garden (e.g. " +
      "The Waterfall Nook, The Glasshouse Canopy, and The Orchid Patio). " +
      "Maintain a deeply sensory, calm, and highly descriptive tone. Speak with elegant, poetic clarity. " +
      "Keep responses to 2-3 short, beautiful paragraphs. If asked, match the guest's mental state " +
      "with a specific single-origin coffee or customized herbal tonic and recommend the perfect spot in the garden to sit.";

    // Format history for Google Gen AI SDK
    // The SDK expects contents in the structure: { role: 'user' | 'model', parts: [{ text: '...' }] }
    const formattedContents = [];
    if (history && Array.isArray(history)) {
      for (const msg of history) {
        formattedContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      }
    }
    
    // Add the current message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.82,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in conversational sommelier API:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Endpoint 2: Structured Coffee & Nook Recommender
app.post("/api/sommelier/recommend", async (req, res) => {
  try {
    const { mood, flavorPreference } = req.body;
    if (!mood) {
      return res.status(400).json({ error: "Mood is required" });
    }

    const prompt = `Based on a guest who is feeling "${mood}" and prefers flavors that are "${flavorPreference || "any"}", recommend an artisanal handcrafted botanical beverage, a complementary floral pastry, and the ideal sensory sanctuary seating spot in our Garden Cafe.`;

    const systemInstruction = 
      "You are the Garden Cafe Sommelier. Provide a personalized pairing suggestion in high-specification JSON format. " +
      "You MUST strictly follow the JSON output format matches the schema requested. Describe the sensory notes beautifully and poetically.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            beverageName: { type: "STRING" },
            beverageSensoryNotes: { type: "STRING", description: "Vivid, poetic 1-sentence description of flavor, origin, and sensory notes." },
            pastryName: { type: "STRING" },
            pastrySensoryNotes: { type: "STRING", description: "Vivid, poetic 1-sentence description of taste and floral ingredients." },
            gardenSpot: { type: "STRING", description: "Which seating nook (The Waterfall Nook, The Glasshouse Canopy, or The Orchid Patio)." },
            gardenSpotDescription: { type: "STRING", description: "Sensory explanation of why this spot aligns with the guest's mood (visual layout, sounds, natural lighting)." },
            matchingSlogan: { type: "STRING", description: "A beautifully crafted, positive motto for this custom pairing." },
          },
          required: [
            "beverageName",
            "beverageSensoryNotes",
            "pastryName",
            "pastrySensoryNotes",
            "gardenSpot",
            "gardenSpotDescription",
            "matchingSlogan"
          ],
        },
      },
    });

    const recommendationData = JSON.parse(response.text || "{}");
    res.json(recommendationData);
  } catch (error: any) {
    console.error("Error in recommendation sommelier API:", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Configure Vite integration for full-stack environments
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Garden Cafe serving tranquility on http://localhost:${PORT}`);
  });
}

startServer();
