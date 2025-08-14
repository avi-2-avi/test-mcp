#!/usr/bin/env node

const { spawn } = require("child_process");

class GeminiSeedTest {
  constructor() {
    this.requestId = 1;
  }

  async testGeminiSeeding() {
    // Check if Google API key is available
    if (!process.env.GOOGLE_API_KEY) {
      console.error("❌ GOOGLE_API_KEY environment variable not found!");
      console.log("\n💡 To test Gemini seeding, set your API key:");
      console.log('   export GOOGLE_API_KEY="your_api_key_here"');
      console.log("   or add it to your .env file");
      process.exit(1);
    }

    console.log("🌱 Testing Gemini Seeding...\n");
    console.log("🔑 Google API Key found ✓");

    // Start the MCP server process
    const serverProcess = spawn("npm", ["run", "mcp"], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env }, // Pass environment variables including GOOGLE_API_KEY
    });

    serverProcess.stderr.on("data", (data) => {
      console.error("Server stderr:", data.toString());
    });

    // Wait for server to initialize
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      // Initialize connection
      console.log("📋 Initializing MCP connection...");
      await this.sendRequest(serverProcess, {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          clientInfo: { name: "seed-test-client", version: "1.0.0" },
        },
      });

      // Check current notes count
      console.log("\n📝 Checking current notes...");
      const beforeSeed = await this.sendRequest(serverProcess, {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/call",
        params: {
          name: "list_notes",
          arguments: { limit: 100 },
        },
      });

      const beforeCount = JSON.parse(beforeSeed.result.content[0].text).length;
      console.log(`Current notes in database: ${beforeCount}`);

      // Seed with Gemini
      console.log("\n🌱 Seeding database with Gemini (3 notes)...");
      console.log("⏳ This may take a few seconds...");

      const seedResponse = await this.sendRequest(serverProcess, {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/call",
        params: {
          name: "seed_with_gemini",
          arguments: {
            count: 3,
            model: "gemini-1.5-flash",
          },
        },
      });

      console.log(`✅ Seeding result: ${seedResponse.result.content[0].text}`);

      // Check notes after seeding
      console.log("\n📝 Checking notes after seeding...");
      const afterSeed = await this.sendRequest(serverProcess, {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/call",
        params: {
          name: "list_notes",
          arguments: { limit: 100 },
        },
      });

      const afterCount = JSON.parse(afterSeed.result.content[0].text).length;
      console.log(`Notes in database after seeding: ${afterCount}`);
      console.log(`New notes added: ${afterCount - beforeCount}`);

      // Display sample notes
      if (afterCount > 0) {
        console.log("\n📋 Sample of generated notes:");
        const notes = JSON.parse(afterSeed.result.content[0].text);
        notes.slice(0, 2).forEach((note, i) => {
          console.log(`\n  ${i + 1}. ${note.title}`);
          console.log(
            `     ${note.content.substring(0, 100)}${
              note.content.length > 100 ? "..." : ""
            }`
          );
        });
      }

      console.log("\n✅ Gemini seeding test completed successfully!");
    } catch (error) {
      console.error("❌ Test failed:", error.message);
    } finally {
      serverProcess.kill();
    }
  }

  async sendRequest(serverProcess, request) {
    return new Promise((resolve, reject) => {
      const requestStr = JSON.stringify(request) + "\n";

      const responseHandler = (data) => {
        const response = data.toString().trim();
        if (response) {
          try {
            const parsed = JSON.parse(response);
            serverProcess.stdout.removeListener("data", responseHandler);
            resolve(parsed);
          } catch (e) {
            serverProcess.stdout.removeListener("data", responseHandler);
            reject(new Error(`Failed to parse response: ${response}`));
          }
        }
      };

      serverProcess.stdout.on("data", responseHandler);
      serverProcess.stdin.write(requestStr);

      // Longer timeout for seeding operation
      setTimeout(() => {
        serverProcess.stdout.removeListener("data", responseHandler);
        reject(new Error(`Timeout waiting for response to ${request.method}`));
      }, 30000); // 30 second timeout for Gemini requests
    });
  }
}

// Run the test
const test = new GeminiSeedTest();
test.testGeminiSeeding().catch(console.error);
