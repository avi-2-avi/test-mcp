import "dotenv/config";
import { z } from "zod";
import { listNotes, searchNotes, seedWithGemini } from "../services/notes";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Reuse the same services as the API for consistency

async function main() {
  const server = new McpServer(
    { name: "test-mcp-server", version: "0.1.0" },
    { capabilities: { tools: {} } }
  );

  server.registerTool(
    "calculate-bmi",
    {
      title: "BMI Calculator",
      description: "Calculate Body Mass Index",
      inputSchema: {
        weightKg: z.number(),
        heightM: z.number(),
      },
    },
    async ({ weightKg, heightM }) => ({
      content: [
        {
          type: "text",
          text: String(weightKg / (heightM * heightM)),
        },
      ],
    })
  );
  server.registerTool(
    "list_notes",
    {
      title: "List Notes",
      description: "List recent notes from the database",
      inputSchema: {
        limit: z.number().optional(),
      },
    },
    async ({ limit }) => {
      const notes = await listNotes(limit ?? 20);
      return { content: [{ type: "text", text: JSON.stringify(notes) }] };
    }
  );

  server.registerTool(
    "search_notes",
    {
      title: "Search Notes",
      description: "Search notes by title/content substring",
      inputSchema: {
        query: z.string(),
        limit: z.number().optional(),
      },
    },
    async ({ query, limit }) => {
      const notes = await searchNotes(query, limit ?? 20);
      return { content: [{ type: "text", text: JSON.stringify(notes) }] };
    }
  );

  server.registerTool(
    "seed_with_gemini",
    {
      title: "Seed with Gemini",
      description: "Use Gemini to generate and insert notes into the DB",
      inputSchema: {
        count: z.number().optional().default(10),
        model: z.string().optional().default("gemini-1.5-flash"),
      },
    },
    async ({ count, model }) => {
      const { inserted } = await seedWithGemini(count ?? 10, model);
      return {
        content: [{ type: "text", text: `Inserted ${inserted} notes` }],
      };
    }
  );

  await server.connect(new StdioServerTransport());
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
