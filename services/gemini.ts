import { GoogleGenAI, Type } from "@google/genai";
import { VideoMetadata } from "../types";

// Initialize Gemini
// Note: API Key is accessed via process.env.API_KEY as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeLink = async (url: string): Promise<VideoMetadata> => {
  // Since we cannot actually scrape TikTok client-side due to CORS and complexity,
  // we will use Gemini to "hallucinate" plausible metadata to make the bot feel real.
  
  const prompt = `
    The user provided this TikTok URL: "${url}".
    
    Please generate a JSON object representing plausible metadata for a viral TikTok video associated with this link.
    Create a funny or interesting title, a realistic author handle (starting with @), a view count (e.g. 1.2M), and a duration string (e.g. 00:45).
    
    Return ONLY the JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                author: { type: Type.STRING },
                views: { type: Type.STRING },
                duration: { type: Type.STRING }
            },
            required: ["title", "author", "views", "duration"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    
    return {
      title: data.title,
      author: data.author,
      views: data.views,
      duration: data.duration,
      // Using a random picsum image to simulate a thumbnail
      thumbnailUrl: `https://picsum.photos/seed/${Math.floor(Math.random() * 1000)}/300/500`
    };

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    // Fallback data
    return {
      title: "Viral Dance Challenge 2024 🔥",
      author: "@tiktok_user_official",
      views: "2.4M",
      duration: "00:30",
      thumbnailUrl: "https://picsum.photos/300/500"
    };
  }
};
