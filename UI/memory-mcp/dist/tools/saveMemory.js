import { z } from "zod";
import { generateHash, generateId } from "../utils/hash.js";
import { logger } from "../utils/logger.js";
import { MemoryTypeSchema, createToolResponse } from "../types/index.js";
export function registerSaveMemory(server, db) {
    server.tool("save_memory", "Save a new memory to persistent storage. Use this to record code patterns, architectural decisions, user preferences, learnings, errors, and any other context that should persist across sessions.", {
        type: MemoryTypeSchema.describe("Type of memory (code_pattern, architecture, task, preference, learning, error, context, decision, note)"),
        category: z.string().describe("Project-specific category (e.g., 'api-patterns', 'testing', 'ui-components')"),
        title: z.string().describe("Brief summary of the memory (1-2 sentences)"),
        content: z.string().describe("Full content - can be code, JSON, or descriptive text"),
        tags: z.array(z.string()).optional().describe("Tags for categorization and search"),
        importance: z.number().min(1).max(10).optional().describe("Importance 1-10, higher = more likely to be loaded. Default: 5"),
        metadata: z.record(z.unknown()).optional().describe("Additional structured metadata as key-value pairs"),
        related_to: z.array(z.string()).optional().describe("IDs of related memories to link"),
        project_path: z.string().optional().describe("Scope to specific project path"),
    }, async ({ type, category, title, content, tags, importance, metadata, related_to, project_path }) => {
        try {
            const id = generateId("mem");
            const contentHash = generateHash(content);
            // Check for duplicate content
            const existing = db.prepare("SELECT id, title FROM memories WHERE content_hash = ?").get(contentHash);
            if (existing) {
                logger.info(`Duplicate memory detected: ${existing.id}`);
                return createToolResponse({
                    success: false,
                    error: "Duplicate content already exists",
                    existing_id: existing.id,
                    existing_title: existing.title,
                });
            }
            // Insert memory
            db.prepare(`
          INSERT INTO memories (id, type, category, title, content, content_hash, metadata, importance, project_path)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, type, category, title, content, contentHash, JSON.stringify(metadata || {}), importance || 5, project_path || null);
            // Handle tags
            if (tags && tags.length > 0) {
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
            // Handle relationships
            if (related_to && related_to.length > 0) {
                const insertRelation = db.prepare(`
            INSERT OR IGNORE INTO memory_relations (source_id, target_id, relation_type)
            VALUES (?, ?, 'related_to')
          `);
                for (const targetId of related_to) {
                    // Verify target exists
                    const targetExists = db.prepare("SELECT 1 FROM memories WHERE id = ?").get(targetId);
                    if (targetExists) {
                        insertRelation.run(id, targetId);
                    }
                }
            }
            logger.info(`Memory saved: ${id} - ${title}`);
            return createToolResponse({
                success: true,
                id,
                title,
                type,
                category,
                message: `Memory saved successfully: "${title}"`,
            });
        }
        catch (error) {
            logger.error("Failed to save memory:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
//# sourceMappingURL=saveMemory.js.map