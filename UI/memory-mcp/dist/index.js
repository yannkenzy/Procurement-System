#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";
import { initDatabase, closeDatabase } from "./database/index.js";
import { logger } from "./utils/logger.js";
async function main() {
    logger.info("Starting Memory MCP Server...");
    try {
        // Initialize database
        const db = initDatabase();
        // Create MCP server with all tools
        const server = createServer(db);
        // Connect via stdio transport
        const transport = new StdioServerTransport();
        await server.connect(transport);
        logger.info("Memory MCP Server started successfully");
        logger.info("Ready to receive requests via stdio");
        // Handle shutdown
        const shutdown = async () => {
            logger.info("Shutting down...");
            closeDatabase();
            process.exit(0);
        };
        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);
    }
    catch (error) {
        logger.error("Failed to start Memory MCP Server:", error);
        process.exit(1);
    }
}
main().catch((error) => {
    logger.error("Unhandled error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map