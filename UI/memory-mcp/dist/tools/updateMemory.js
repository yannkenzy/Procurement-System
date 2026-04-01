import { z } from "zod";
import { generateHash } from "../utils/hash.js";
import { logger } from "../utils/logger.js";
import { createToolResponse, parseMemoryRow } from "../types/index.js";
export function registerUpdateMemory(server, db) {
    server.tool("update_memory", "Update an existing memory. Use this to refine, correct, or add information to a previously saved memory.", {
        id: z.string().describe("Memory ID to update"),
        title: z.string().optional().describe("New title"),
        content: z.string().optional().describe("New content (will update content_hash)"),
        tags: z.array(z.string()).optional().describe("New tags (replaces existing tags)"),
        importance: z.number().min(1).max(10).optional().describe("New importance level"),
        metadata: z.record(z.unknown()).optional().describe("Metadata to merge with existing"),
        category: z.string().optional().describe("New category"),
    }, async ({ id, title, content, tags, importance, metadata, category }) => {
        try {
            // Get existing memory
            const existing = db
                .prepare("SELECT * FROM memories WHERE id = ?")
                .get(id);
            if (!existing) {
                return createToolResponse({
                    success: false,
                    error: `Memory not found: ${id}`,
                });
            }
            // Build update query
            const updates = [];
            const params = [];
            if (title !== undefined) {
                updates.push("title = ?");
                params.push(title);
            }
            if (content !== undefined) {
                const newHash = generateHash(content);
                // Check for duplicate (excluding current memory)
                const duplicate = db
                    .prepare("SELECT id FROM memories WHERE content_hash = ? AND id != ?")
                    .get(newHash, id);
                if (duplicate) {
                    return createToolResponse({
                        success: false,
                        error: "Updated content would create a duplicate",
                        duplicate_id: duplicate.id,
                    });
                }
                updates.push("content = ?");
                params.push(content);
                updates.push("content_hash = ?");
                params.push(newHash);
            }
            if (importance !== undefined) {
                updates.push("importance = ?");
                params.push(importance);
            }
            if (category !== undefined) {
                updates.push("category = ?");
                params.push(category);
            }
            if (metadata !== undefined) {
                // Merge with existing metadata
                const existingMetadata = JSON.parse(existing.metadata || "{}");
                const mergedMetadata = { ...existingMetadata, ...metadata };
                updates.push("metadata = ?");
                params.push(JSON.stringify(mergedMetadata));
            }
            // Always update updated_at
            updates.push("updated_at = datetime('now')");
            if (updates.length > 1) {
                // More than just updated_at
                const sql = `UPDATE memories SET ${updates.join(", ")} WHERE id = ?`;
                params.push(id);
                db.prepare(sql).run(...params);
            }
            // Handle tags replacement
            if (tags !== undefined) {
                // Remove existing tags
                db.prepare("DELETE FROM memory_tags WHERE memory_id = ?").run(id);
                // Add new tags
                if (tags.length > 0) {
                    const insertTag = db.prepare("INSERT OR IGNORE INTO tags (name) VALUES (?)");
                    const getTagId = db.prepare("SELECT id FROM tags WHERE name = ?");
                    const insertMemoryTag = db.prepare("INSERT INTO memory_tags (memory_id, tag_id) VALUES (?, ?)");
                    for (const tag of tags) {
                        insertTag.run(tag);
                        const tagRow = getTagId.get(tag);
                        if (tagRow) {
                            insertMemoryTag.run(id, tagRow.id);
                        }
                    }
                }
            }
            // Get updated memory
            const updated = db
                .prepare("SELECT * FROM memories WHERE id = ?")
                .get(id);
            // Get tags
            const memoryTags = db
                .prepare(`
            SELECT t.name FROM tags t
            JOIN memory_tags mt ON t.id = mt.tag_id
            WHERE mt.memory_id = ?
          `)
                .all(id);
            logger.info(`Memory updated: ${id}`);
            return createToolResponse({
                success: true,
                id,
                message: "Memory updated successfully",
                memory: {
                    ...parseMemoryRow(updated),
                    tags: memoryTags.map((t) => t.name),
                },
            });
        }
        catch (error) {
            logger.error("Failed to update memory:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
//# sourceMappingURL=updateMemory.js.map