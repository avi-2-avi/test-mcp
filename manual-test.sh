#!/bin/bash

echo "🚀 Manual MCP Server Testing Guide"
echo "=================================="
echo ""

echo "1. Start your MCP server in one terminal:"
echo "   npm run mcp"
echo ""

echo "2. In another terminal, you can send JSON-RPC requests manually:"
echo ""

echo "📋 Initialize the connection:"
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"clientInfo":{"name":"test-client","version":"1.0.0"}}}'
echo ""

echo "🔧 List available tools:"
echo '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
echo ""

echo "🧮 Test BMI calculation (70kg, 1.75m):"
echo '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"calculate-bmi","arguments":{"weightKg":70,"heightM":1.75}}}'
echo ""

echo "📝 List notes (limit 3):"
echo '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"list_notes","arguments":{"limit":3}}}'
echo ""

echo "🔍 Search notes:"
echo '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"search_notes","arguments":{"query":"security","limit":2}}}'
echo ""

echo "🌱 Seed with Gemini (requires GOOGLE_API_KEY):"
echo '{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"seed_with_gemini","arguments":{"count":3}}}'
echo ""

echo "💡 Tip: Copy these JSON requests and paste them into the MCP server's stdin"
echo "    The server will respond with JSON-RPC responses"
echo ""

echo "🔄 Automated test scripts:"
echo "   # Basic MCP functionality test"
echo "   node test-mcp-client.js"
echo ""
echo "   # Gemini seeding test (requires GOOGLE_API_KEY)"
echo "   GOOGLE_API_KEY=your_key node test-seed-gemini.js"
echo ""
echo "💡 Make sure to set your GOOGLE_API_KEY environment variable for seeding tests!"
echo ""
