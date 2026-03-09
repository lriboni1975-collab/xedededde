import { GoogleGenAI } from "@google/genai";
import { AmazonDeal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function fetchAmazonDeals(): Promise<AmazonDeal[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Find 10 current hot deals on Amazon Italy (amazon.it). Return them as a JSON array of objects with: id, title, price (string with symbol), numericPrice (number), originalPrice (string with symbol), discount (percentage), imageUrl (REAL direct image URL from amazon if possible, or high quality product image), url (direct amazon.it link), category, and priceHistory (an array of 7 objects with 'date' and 'price' representing the trend over the last week). Ensure the URLs are valid amazon.it links.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) return [];
    
    // Clean potential markdown code blocks
    const cleanedText = text.replace(/```json\n?|```/g, "").trim();
    const deals = JSON.parse(cleanedText) as AmazonDeal[];
    return deals;
  } catch (error) {
    console.error("Error fetching deals:", error);
    // Fallback mock data if search fails or API limit reached
    return [
      {
        id: "1",
        title: "Samsung Galaxy S24 Ultra",
        price: "1199€",
        numericPrice: 1199,
        originalPrice: "1499€",
        discount: "20%",
        imageUrl: "https://m.media-amazon.com/images/I/71WkS89S2vL._AC_SL1500_.jpg",
        url: "https://www.amazon.it/s?k=samsung+galaxy+s24+ultra",
        category: "Elettronica",
        priceHistory: [
          { date: "03/03", price: 1499 },
          { date: "04/03", price: 1450 },
          { date: "05/03", price: 1400 },
          { date: "06/03", price: 1350 },
          { date: "07/03", price: 1250 },
          { date: "08/03", price: 1200 },
          { date: "09/03", price: 1199 }
        ]
      },
      {
        id: "2",
        title: "Sony WH-1000XM5 Cuffie",
        price: "299€",
        numericPrice: 299,
        originalPrice: "399€",
        discount: "25%",
        imageUrl: "https://m.media-amazon.com/images/I/61vjK2qX6PL._AC_SL1500_.jpg",
        url: "https://www.amazon.it/s?k=sony+wh-1000xm5",
        category: "Audio",
        priceHistory: [
          { date: "03/03", price: 399 },
          { date: "04/03", price: 380 },
          { date: "05/03", price: 370 },
          { date: "06/03", price: 350 },
          { date: "07/03", price: 320 },
          { date: "08/03", price: 310 },
          { date: "09/03", price: 299 }
        ]
      }
    ];
  }
}
