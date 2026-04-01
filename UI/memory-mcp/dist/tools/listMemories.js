import { z } from "zod";
import { logger } from "../utils/logger.js";
import { MemoryTypeSchema, SortBySchema, createToolResponse, parseMemoryRow, } from "../types/index.js";
export function registerListMemories(server, db) {
    server.tool("list_memories", "Browse and list memories by type, category, or tags. Use this to explore what has been stored without a specific search query.", {
        type: MemoryTypeSchema.optional().describe("Filter by memory type"),
        category: z.string().optional().describe("Filter by category"),
        tags: z.array(z.string()).optional().describe("Filter by tags (memories must have at least one of these tags)"),
        limit: z.number().min(1).max(100).optional().describe("Max results. Default: 20"),
        offset: z.number().min(0).optional().describe("Pagination offset. Default: 0"),
        sort_by: SortBySchema.optional().describe("Sort order. Default: recent"),
        project_path: z.string().optional().describe("Scope to specific project path"),
    }, async ({ type, category, tags, limit = 20, offset = 0, sort_by = "recent", project_path }) => {
        try {
            let sql = `
          SELECT * FROM memories
          WHERE (expires_at IS NULL OR expires_at > datetime('now'))
        `;
            const params = [];
            if (type) {
                sql += ` AND type = ?`;
                params.push(type);
            }
            if (category) {
                sql += ` AND category = ?`;
                params.push(category);
            }
            if (project_path) {
                sql += ` AND (project_path = ? OR project_path IS NULL)`;
                params.push(project_path);
            }
            // Sort order
            switch (sort_by) {
                case "importance":
                    sql += ` ORDER BY importance DESC, created_at DESC`;
                    break;
                case "access_count":
                    sql += ` ORDER BY access_count DESC, created_at DESC`;
                    break;
                case "relevance":
                case "recent":
                default:
                    sql += ` ORDER BY created_at DESC`;
                    break;
            }
            sql += ` LIMIT ? OFFSET ?`;
            params.push(limit, offset);
            let memories = db.prepare(sql).all(...params);
            // Filter by tags if specified
            if (tags && tags.length > 0 && memories.length > 0) {
                const memoryIds = memories.map((m) => m.id);
                const taggedMemories = db
                    .prepare(`
              SELECT DISTINCT memory_id FROM memory_tags mt
              JOIN tags t ON mt.tag_id = t.id
              WHERE t.name IN (${tags.map(() => "?").join(", ")})
              AND memory_id IN (${memoryIds.map(() => "?").join(", ")})
            `)
                    .all(...tags, ...memoryIds);
                const taggedIds = new Set(taggedMemories.map((t) => t.memory_id));
                memories = memories.filter((m) => taggedIds.has(m.id));
            }
            // Get tags for each memory
            const getMemoryTags = db.prepare(`
          SELECT t.name FROM tags t
          JOIN memory_tags mt ON t.id = mt.tag_id
          WHERE mt.memory_id = ?
        `);
            const results = memories.map((row) => {
                const parsed = parseMemoryRow(row);
                const memoryTags = getMemoryTags.all(row.id);
                return {
                    ...parsed,
                    tags: memoryTags.map((t) => t.name),
                };
            });
            // Get total count
            let countSql = `
          SELECT COUNT(*) as total FROM memories
          WHERE (expires_at IS NULL OR expires_at > datetime('now'))
        `;
            const countParams = [];
            if (type) {
                countSql += ` AND type = ?`;
                countParams.push(type);
            }
            if (category) {
                countSql += ` AND category = ?`;
                countParams.push(category);
            }
            const countResult = db.prepare(countSql).get(...countParams);
            // Get unique categories and types for discovery
            const categories = db
                .prepare("SELECT DISTINCT category FROM memories ORDER BY category")
                .all();
            const types = db
                .prepare("SELECT DISTINCT type FROM memories ORDER BY type")
                .all();
            logger.info(`Listed ${results.length} memories`);
            return createToolResponse({
                success: true,
                total: countResult.total,
                count: results.length,
                offset,
                filters: { type, category, tags },
                available_categories: categories.map((c) => c.category),
                available_types: types.map((t) => t.type),
                memories: results,
            });
        }
        catch (error) {
            logger.error("Failed to list memories:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
                memories: [],
            });
        }
    });
}
//# sourceMappingURL=listMemories.js.map