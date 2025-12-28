
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getGalacticRank = async (score: number, maxCombo: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `The player just finished "Space Alien Remake". 
      Stats: Score: ${score}, Max Combo: ${maxCombo}. 
      Give them a funny, short (max 15 words) "Galactic Rank" and a cheeky comment as a Space Commander.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rank: { type: Type.STRING },
            comment: { type: Type.STRING }
          },
          required: ["rank", "comment"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      rank: score > 500 ? "Star Lord" : "Space Cadet",
      comment: "Good effort, recruit. Keep blasting those neon pests!"
    };
  }
};
