import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { createDatabaseFromEnv } from "../db";
import {
  listNotes as listNotesSvc,
  searchNotes as searchNotesSvc,
  seedWithGemini,
} from "../services/notes";
import { z } from "zod";

const app = express();
app.use(cors());
app.use(express.json());

const db = createDatabaseFromEnv();

app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get("/notes", async (_req: Request, res: Response) => {
  const notes = await listNotesSvc(100);
  res.json({ notes });
});

const createNoteSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
});

app.post("/notes", async (req: Request, res: Response) => {
  const parsed = createNoteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  const note = await db.insertNote(parsed.data);
  res.status(201).json({ note });
});

app.get("/search", async (req: Request, res: Response) => {
  const q = (req.query.q as string) || "";
  const notes = await searchNotesSvc(q, 50);
  res.json({ notes });
});

app.post("/seed", async (req: Request, res: Response) => {
  const count = typeof req.body?.count === "number" ? req.body.count : 10;
  try {
    const result = await seedWithGemini(count);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || String(err) });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${port}`);
});
