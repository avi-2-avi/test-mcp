import { createDatabaseFromEnv } from "../db";
import { GoogleGenerativeAI } from "@google/generative-ai";

const db = createDatabaseFromEnv();

export async function listNotes(limit: number = 20) {
  return db.listNotes(limit);
}

export async function searchNotes(query: string, limit: number = 20) {
  return db.searchNotes(query, limit);
}

export async function seedWithGemini(
  count: number = 10,
  modelOverride?: string
) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error("Missing GOOGLE_API_KEY");
  const modelName =
    modelOverride || process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });
  const prompt = `Generate ${count} short knowledge base notes as JSON array of {title, content}.`;
  const response = await model.generateContent(prompt);
  const text = response.response.text();
  const items: Array<{ title: string; content: string }> = JSON.parse(text);
  for (const item of items) {
    if (item.title && item.content) {
      await db.insertNote(item);
    }
  }
  return { inserted: items.length };
}
