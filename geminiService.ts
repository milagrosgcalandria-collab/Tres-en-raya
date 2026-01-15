
import { GoogleGenAI, Type } from "@google/genai";
import { Player } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getAIMove = async (board: Player[]): Promise<{ index: number; reasoning: string }> => {
  const prompt = `Estás jugando al Tres en Raya como el jugador 'O'. 
  El tablero actual es: ${board.map((v, i) => v === null ? i : v).join(', ')}. 
  Analiza la mejor jugada para ganar o bloquear al jugador 'X'.
  Responde únicamente con un objeto JSON que contenga el índice (0-8) y una breve explicación de tu razonamiento.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            index: { type: Type.NUMBER, description: "El índice del tablero del 0 al 8" },
            reasoning: { type: Type.STRING, description: "Breve explicación de la jugada" }
          },
          required: ["index", "reasoning"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    // Fallback simple: elegir la primera casilla vacía
    const emptyIndices = board.map((val, idx) => (val === null ? idx : null)).filter((val) => val !== null) as number[];
    return {
      index: emptyIndices[0],
      reasoning: "Hubo un error con el cerebro de la IA, así que tomé la primera casilla libre."
    };
  }
};
