import "dotenv/config";
import { createDatabaseFromEnv } from "../db";
import { GoogleGenerativeAI } from "@google/generative-ai";

async function main() {
  const db = createDatabaseFromEnv();

  const apiKey = process.env.GOOGLE_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  if (!apiKey) {
    throw new Error("Missing GOOGLE_API_KEY in environment");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  const prompt = `Generate 10 short knowledge base notes.
Each note should have a concise title and a 2-3 sentence body.
Return JSON array of objects with keys: title, content.`;

  const response = await model.generateContent(prompt);
  const text = response.response.text();

  let items: Array<{ title: string; content: string }>;
  try {
    items = JSON.parse(text);
  } catch {
    // Fallback: try to extract JSON from markdown fences
    const match =
      text.match(/```json([\s\S]*?)```/i) || text.match(/```([\s\S]*?)```/);
    if (!match) throw new Error("Could not parse JSON from Gemini response");
    items = JSON.parse(match[1]);
  }

  for (const item of items) {
    if (item.title && item.content) {
      await db.insertNote({ title: item.title, content: item.content });
    }
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded ${items.length} notes.`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
