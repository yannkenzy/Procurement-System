import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type Database from "better-sqlite3";
import { logger } from "./utils/logger.js";

// Import all tools
import { registerSaveMemory } from "./tools/saveMemory.js";
import { registerLoadContext } from "./tools/loadContext.js";
import { registerSearchMemory } from "./tools/searchMemory.js";
import { registerStartTask } from "./tools/startTask.js";
import { registerCompleteTask } from "./tools/completeTask.js";
import { registerListMemories } from "./tools/listMemories.js";
import { registerUpdateMemory } from "./tools/updateMemory.js";
import { registerDeleteMemory } from "./tools/deleteMemory.js";
import { registerGetStats } from "./tools/getStats.js";
import { registerExportMemories } from "./tools/exportMemories.js";

export function createServer(db: Database.Database): McpServer {
  const server = new McpServer({
    name: "memory-mcp",
    version: "1.0.0",
  });

  logger.info("Registering MCP tools...");

  // Register all tools
  registerSaveMemory(server, db);
  registerLoadContext(server, db);
  registerSearchMemory(server, db);
  registerStartTask(server, db);
  registerCompleteTask(server, db);
  registerListMemories(server, db);
  registerUpdateMemory(server, db);
  registerDeleteMemory(server, db);
  registerGetStats(server, db);
  registerExportMemories(server, db);

  logger.info("All tools registered successfully");

  return server;
}
