import Datastore from "nedb-promises";
import path from "node:path";
import fs from "node:fs";

export type Note = {
  _id?: string;
  title: string;
  content: string;
  createdAt: number;
};

export class Database {
  private notes: Datastore<Note>;

  constructor(dbFilePath: string) {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.notes = Datastore.create({ filename: dbFilePath, autoload: true });
    this.notes.ensureIndex({ fieldName: "createdAt" });
  }

  async insertNote(note: Omit<Note, "_id" | "createdAt">): Promise<Note> {
    const doc: Note = { ...note, createdAt: Date.now() };
    return this.notes.insert(doc);
  }

  async listNotes(limit = 50): Promise<Note[]> {
    return this.notes.find({}).sort({ createdAt: -1 }).limit(limit).exec();
  }

  async searchNotes(query: string, limit = 50): Promise<Note[]> {
    const regex = new RegExp(query, "i");
    return this.notes
      .find({ $or: [{ title: regex }, { content: regex }] })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}

export function createDatabaseFromEnv(): Database {
  const dbFilePath = process.env.DB_FILE || ".data/app.db";
  return new Database(dbFilePath);
}
