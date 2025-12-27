import { GoogleGenAI, Type } from "@google/genai";
import { ImpactType, ImpactSeverity } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface AIImpactSuggestion {
  description: string;
  type: ImpactType;
  severity: ImpactSeverity;
  reasoning: string;
}

export const analyzeFeatureImpacts = async (featureDescription: string): Promise<AIImpactSuggestion[]> => {
  try {
    const model = "gemini-2.5-flash"; // Using flash for speed in interactive tools
    
    const response = await ai.models.generateContent({
      model: model,
      contents: `Analyze the following feature description for a software project and list potential technical impacts. 
      Separate them into Frontend (UI/UX, Client logic) and Backend (API, Database, Logic) impacts.
      
      Feature Description: "${featureDescription}"`,
      config: {
        systemInstruction: "You are a senior technical architect. Your goal is to identify risks and necessary changes (Impacts) for a development team.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: {
                type: Type.STRING,
                description: "A concise technical description of the impact.",
              },
              type: {
                type: Type.STRING,
                enum: [ImpactType.FRONTEND, ImpactType.BACKEND],
                description: "Whether this affects frontend or backend.",
              },
              severity: {
                type: Type.STRING,
                enum: [ImpactSeverity.LOW, ImpactSeverity.MEDIUM, ImpactSeverity.HIGH, ImpactSeverity.BLOCKER],
                description: "Estimated severity or risk level.",
              },
              reasoning: {
                type: Type.STRING,
                description: "Brief explanation why this is an impact.",
              }
            },
            required: ["description", "type", "severity", "reasoning"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    return JSON.parse(text) as AIImpactSuggestion[];

  } catch (error) {
    console.error("Error analyzing impacts with Gemini:", error);
    // Return empty array on error to prevent app crash, let UI handle empty state
    return [];
  }
};