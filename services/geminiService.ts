import { GoogleGenAI } from "@google/genai";
import { MOCK_REFERENCES } from "../constants";

export const generateDraftWithCitations = async (topic: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const refsContext = MOCK_REFERENCES.map(r => `[${r.id}]: ${r.title} (${r.sourceName})`).join('\n');

  const prompt = `
    Write a short, informative paragraph (approx 100 words) about: "${topic}".
    
    You have access to the following references:
    ${refsContext}
    
    IMPORTANT: 
    1. Use the references naturally in the text using the format [id] or [id, id]. 
    2. Only use the IDs provided in the list.
    3. Format the output as simple HTML (using <p>, <h1>, <strong> tags only). 
    4. Do not wrap the output in markdown code blocks. Just return the raw HTML string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "<p>Could not generate text.</p>";
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
};