import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type SoundType = 'engine' | 'brake' | 'collision' | 'pulse' | 'noise';

export type HapticPattern = {
  name: string;
  duration: number;
  intensities: number[]; // 0 to 1
  soundType?: SoundType;
};

export const PREDEFINED_PATTERNS: Record<string, HapticPattern> = {
  engine: {
    name: "Engine Idle",
    duration: 2000,
    intensities: Array.from({ length: 40 }, () => 0.2 + Math.random() * 0.1),
    soundType: 'engine'
  },
  braking: {
    name: "Hard Braking",
    duration: 1500,
    intensities: Array.from({ length: 30 }, (_, i) => Math.max(0, 0.8 - i * 0.03 + (Math.random() * 0.1))),
    soundType: 'brake'
  },
  collision: {
    name: "Collision",
    duration: 800,
    // Spike to 1, then quick decay with a secondary bump
    intensities: [1, 0.9, 0.8, 0.4, 0.2, 0.1, 0.3, 0.2, 0.1, 0.05, 0.02, 0, 0, 0, 0, 0],
    soundType: 'collision'
  },
  heartbeat: {
    name: "Heartbeat",
    duration: 1000,
    intensities: [0, 0.6, 0.8, 0.2, 0, 0, 0.4, 0.6, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    soundType: 'pulse'
  },
  rapid_fire: {
    name: "Rapid Fire",
    duration: 1000,
    intensities: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    soundType: 'collision'
  },
  power_up: {
    name: "Power Up",
    duration: 2000,
    intensities: Array.from({ length: 40 }, (_, i) => Math.pow(i / 39, 2)), // Exponential curve
    soundType: 'engine'
  },
  footsteps: {
    name: "Heavy Footsteps",
    duration: 2000,
    intensities: [0.8, 0.2, 0, 0, 0, 0, 0, 0, 0.8, 0.2, 0, 0, 0, 0, 0, 0, 0.8, 0.2, 0, 0, 0, 0, 0, 0, 0.8, 0.2, 0, 0, 0, 0, 0, 0, 0.8, 0.2, 0, 0, 0, 0, 0, 0],
    soundType: 'collision'
  },
  alarm: {
    name: "Warning Alarm",
    duration: 1500,
    intensities: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0],
    soundType: 'pulse'
  }
};

export async function generateCustomPattern(description: string): Promise<HapticPattern> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a haptic feedback vibration pattern for the following event: "${description}".
    The pattern should be represented as an array of 20 to 60 intensity values (sampled every 50ms).
    Each intensity value must be a number between 0.0 and 1.0.
    Also select the most appropriate soundType from: 'engine', 'brake', 'collision', 'pulse', 'noise'.
    Return a JSON object with 'name' (a short title), 'duration' (number of samples * 50), 'intensities' (the array of numbers), and 'soundType'.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          duration: { type: Type.NUMBER },
          intensities: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER }
          },
          soundType: {
            type: Type.STRING,
            enum: ['engine', 'brake', 'collision', 'pulse', 'noise'],
            description: "The type of sound to synthesize for this event."
          }
        },
        required: ["name", "duration", "intensities", "soundType"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate pattern");
  
  const data = JSON.parse(text);
  return data as HapticPattern;
}

