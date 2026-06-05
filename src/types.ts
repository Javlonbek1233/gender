export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface PresetNook {
  id: string;
  name: string;
  description: string;
  imagePath: string;
  ambiance: string;
  color: string;
}

export interface BrewCustomization {
  base: string;
  scent: string;
  sweetener: string;
}

export interface Recommendation {
  beverageName: string;
  beverageSensoryNotes: string;
  pastryName: string;
  pastrySensoryNotes: string;
  gardenSpot: string;
  gardenSpotDescription: string;
  matchingSlogan: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  mood: string;
  spot: string;
}
