#!/usr/bin/env node

const { spawn } = require("child_process");

class MCPTestClient {
  constructor() {
    this.requestId = 1;
  }

  async testMCPServer() {
    console.log("🚀 Starting MCP Server test...\n");

    // Start the MCP server process
    const serverProcess = spawn("npm", ["run", "mcp"], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let serverOutput = "";
    serverProcess.stdout.on("data", (data) => {
      serverOutput += data.toString();
    });

    serverProcess.stderr.on("data", (data) => {
      console.error("Server stderr:", data.toString());
    });

    // Wait a bit for server to initialize
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      // Test 1: Initialize
      console.log("📋 Test 1: Initialize connection");
      const initRequest = {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {},
          },
          clientInfo: {
            name: "test-client",
            version: "1.0.0",
          },
        },
      };

      await this.sendRequest(serverProcess, initRequest);

      // Test 2: List available tools
      console.log("🔧 Test 2: List available tools");
      const toolsRequest = {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/list",
      };

      await this.sendRequest(serverProcess, toolsRequest);

      // Test 3: Seed database with Gemini (if API key available)
      const hasGoogleApiKey = process.env.GOOGLE_API_KEY;
      if (hasGoogleApiKey) {
        console.log("🌱 Test 3: Seed database with Gemini");
        console.log("⏳ This may take up to 30 seconds...");
        const seedRequest = {
          jsonrpc: "2.0",
          id: this.requestId++,
          method: "tools/call",
          params: {
            name: "seed_with_gemini",
            arguments: {
              count: 3,
              model: "5-gemini-1.flash",
            },
          },
        };

        await this.sendRequest(serverProcess, seedRequest);
      } else {
        console.log(
          "⚠️  Test 3: Skipping Gemini seeding (no GOOGLE_API_KEY found)"
        );
      }

      // Test 4: Test BMI calculation
      console.log("🧮 Test 4: Test BMI calculation");
      const bmiRequest = {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/call",
        params: {
          name: "calculate-bmi",
          arguments: {
            weightKg: 70,
            heightM: 1.75,
          },
        },
      };

      await this.sendRequest(serverProcess, bmiRequest);

      // Test 5: List notes
      console.log("📝 Test 5: List notes");
      const listNotesRequest = {
        jsonrpc: "2.0",
        id: this.requestId++,
        method: "tools/call",
        params: {
          name: "list_notes",
          arguments: {
            limit: 5,
          },
        },
      };

      await this.sendRequest(serverProcess, listNotesRequest);

      // Test 6: Search notes (if we have data)
      if (hasGoogleApiKey) {
        console.log("🔍 Test 6: Search notes");
        const searchRequest = {
          jsonrpc: "2.0",
          id: this.requestId++,
          method: "tools/call",
          params: {
            name: "search_notes",
            arguments: {
              query: "security",
              limit: 2,
            },
          },
        };

        await this.sendRequest(serverProcess, searchRequest);
      }

      console.log("\n✅ All tests completed!");
    } catch (error) {
      console.error("❌ Test failed:", error);
    } finally {
      serverProcess.kill();
    }
  }

  async sendRequest(serverProcess, request) {
    return new Promise((resolve, reject) => {
      const requestStr = JSON.stringify(request) + "\n";

      // Set up response handler
      const responseHandler = (data) => {
        const response = data.toString().trim();
        if (response) {
          try {
            const parsed = JSON.parse(response);
            console.log(
              `✓ Response for ${request.method}:`,
              JSON.stringify(parsed, null, 2)
            );
            serverProcess.stdout.removeListener("data", responseHandler);
            resolve(parsed);
          } catch (e) {
            console.log(`Raw response: ${response}`);
            serverProcess.stdout.removeListener("data", responseHandler);
            resolve(response);
          }
        }
      };

      serverProcess.stdout.on("data", responseHandler);

      // Send request
      serverProcess.stdin.write(requestStr);

      // Dynamic timeout based on request type
      const isGeminiRequest = request.params?.name === "seed_with_gemini";
      const timeout = isGeminiRequest ? 30000 : 5000; // 30 seconds for Gemini, 5 seconds for others

      setTimeout(() => {
        serverProcess.stdout.removeListener("data", responseHandler);
        reject(new Error(`Timeout waiting for response to ${request.method}`));
      }, timeout);
    });
  }
}

// Run the test
const client = new MCPTestClient();
client.testMCPServer().catch(console.error);
