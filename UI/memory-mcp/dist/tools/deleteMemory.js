import { z } from "zod";
import { logger } from "../utils/logger.js";
import { createToolResponse } from "../types/index.js";
export function registerDeleteMemory(server, db) {
    server.tool("delete_memory", "Delete a memory by ID. Use this to remove outdated, incorrect, or no longer relevant memories.", {
        id: z.string().describe("Memory ID to delete"),
        confirm: z.boolean().optional().describe("Confirm deletion. Must be true to delete."),
    }, async ({ id, confirm }) => {
        try {
            // Get memory details first
            const memory = db
                .prepare("SELECT id, title, type, category FROM memories WHERE id = ?")
                .get(id);
            if (!memory) {
                return createToolResponse({
                    success: false,
                    error: `Memory not found: ${id}`,
                });
            }
            if (!confirm) {
                return createToolResponse({
                    success: false,
                    requires_confirmation: true,
                    memory: {
                        id: memory.id,
                        title: memory.title,
                        type: memory.type,
                        category: memory.category,
                    },
                    message: "Call again with confirm: true to delete this memory.",
                });
            }
            // Delete memory (cascade will handle tags and relations)
            db.prepare("DELETE FROM memories WHERE id = ?").run(id);
            logger.info(`Memory deleted: ${id} - ${memory.title}`);
            return createToolResponse({
                success: true,
                deleted_id: id,
                deleted_title: memory.title,
                message: `Memory "${memory.title}" deleted successfully.`,
            });
        }
        catch (error) {
            logger.error("Failed to delete memory:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
//# sourceMappingURL=deleteMemory.js.map