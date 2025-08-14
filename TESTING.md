# MCP Server Testing Guide

This guide shows you how to test your MCP (Model Context Protocol) server locally.

## Quick Start

### 1. Basic MCP Functionality Test
```bash
node test-mcp-client.js
```
This will test:
- ✅ MCP connection initialization
- ✅ Tool listing
- ✅ BMI calculation tool
- ✅ Notes listing (will show empty if no data)
- ⚠️  Skips Gemini seeding (if no API key)

### 2. Gemini Seeding Test
First, make sure you have a Google API key set up:

```bash
# Option 1: Export environment variable
export GOOGLE_API_KEY="your_gemini_api_key_here"
node test-seed-gemini.js

# Option 2: Set inline
GOOGLE_API_KEY="your_gemini_api_key_here" node test-seed-gemini.js
```

This will:
- ✅ Check for Google API key
- ✅ Seed database with 3 sample notes using Gemini
- ✅ Show before/after note counts
- ✅ Display sample generated content

### 3. Complete Test with Seeding
```bash
# Set your API key first
export GOOGLE_API_KEY="your_gemini_api_key_here"
node test-mcp-client.js
```
This runs all tests including Gemini seeding and search functionality.

## Manual Testing

You can also test the MCP server manually by running the server and sending JSON-RPC requests:

### 1. Start the MCP server
```bash
npm run mcp
```

### 2. In another terminal, send requests
```bash
# Initialize connection
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"clientInfo":{"name":"test-client","version":"1.0.0"}}}' | npm run mcp

# List available tools
echo '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' | npm run mcp

# Calculate BMI
echo '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"calculate-bmi","arguments":{"weightKg":70,"heightM":1.75}}}' | npm run mcp
```

## Available MCP Tools

Your server exposes these tools:

1. **calculate-bmi** - Calculate Body Mass Index
   - Parameters: `weightKg` (number), `heightM` (number)

2. **list_notes** - List recent notes from database  
   - Parameters: `limit` (optional number, default 20)

3. **search_notes** - Search notes by content
   - Parameters: `query` (string), `limit` (optional number, default 20)

4. **seed_with_gemini** - Generate notes using Gemini AI
   - Parameters: `count` (optional number, default 10), `model` (optional string, default "gemini-1.5-flash")
   - Requires: `GOOGLE_API_KEY` environment variable

## Test Files Created

- `test-mcp-client.js` - Main automated test suite
- `test-seed-gemini.js` - Dedicated Gemini seeding test
- `manual-test.sh` - Manual testing guide and commands
- `init-db.js` - Database initialization helper

## Troubleshooting

### Database Issues
If you encounter database errors, try:
```bash
node init-db.js  # Reinitialize database
```

### API Key Issues
Make sure your Google API key is valid and has Gemini API access enabled.

### Server Not Starting
Check that all dependencies are installed:
```bash
npm install
```

## What Each Test Validates

✅ **MCP Protocol Compliance** - Proper JSON-RPC 2.0 communication
✅ **Tool Registration** - All tools are properly registered and discoverable  
✅ **Tool Execution** - Tools execute correctly and return proper responses
✅ **Database Operations** - CRUD operations work through MCP tools
✅ **AI Integration** - Gemini API integration functions correctly
✅ **Error Handling** - Graceful handling of missing API keys and other errors
