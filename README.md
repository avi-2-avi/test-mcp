## test-mcp

Minimal Node + TypeScript API with embedded NoSQL DB (NeDB), Gemini-powered seeding, and an MCP server exposing tools to interact with the DB.

### Prerequisites
- Node.js >= 18

### Setup
1. Copy env and edit values:
```bash
cp env.example .env
```

2. Install dependencies:
```bash
npm install
```

### Run the API
```bash
npm run dev
```
API: `GET /health`, `GET /notes`, `POST /notes` (JSON: `{title, content}`), `GET /search?q=...`.

### Seed the DB via Gemini
```bash
GOOGLE_API_KEY=... npm run seed
```

### Run the MCP server
```bash
npm run mcp
```
Tools: `list_notes`, `search_notes`, `seed_with_gemini`.


