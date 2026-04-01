import { z } from "zod";
import { logger } from "../utils/logger.js";
import { MemoryTypeSchema, SortBySchema, createToolResponse, parseMemoryRow, } from "../types/index.js";
export function registerSearchMemory(server, db) {
    server.tool("search_memories", "Full-text search across all memories. Use this to find specific patterns, decisions, or learnings from the past.", {
        query: z.string().describe("Search query - supports full-text search"),
        types: z.array(MemoryTypeSchema).optional().describe("Filter by memory types"),
        tags: z.array(z.string()).optional().describe("Filter by tags"),
        category: z.string().optional().describe("Filter by category"),
        limit: z.number().min(1).max(100).optional().describe("Max results. Default: 20"),
        offset: z.number().min(0).optional().describe("Pagination offset. Default: 0"),
        sort_by: SortBySchema.optional().describe("Sort order: relevance, recent, importance, access_count. Default: relevance"),
        project_path: z.string().optional().describe("Scope to specific project path"),
    }, async ({ query, types, tags, category, limit = 20, offset = 0, sort_by = "relevance", project_path }) => {
        try {
            // Build FTS query
            const ftsQuery = query
                .split(/\s+/)
                .filter((term) => term.length > 0)
                .map((term) => `"${term.replace(/"/g, '""')}"*`)
                .join(" OR ");
            if (!ftsQuery) {
                return createToolResponse({
                    success: false,
                    error: "Empty search query",
                    results: [],
                });
            }
            let sql = `
          SELECT m.*, fts.rank as relevance_score
          FROM memories m
          JOIN memories_fts fts ON m.rowid = fts.rowid
          WHERE memories_fts MATCH ?
        `;
            const params = [ftsQuery];
            if (types && types.length > 0) {
                sql += ` AND m.type IN (${types.map(() => "?").join(", ")})`;
                params.push(...types);
            }
            if (category) {
                sql += ` AND m.category = ?`;
                params.push(category);
            }
            if (project_path) {
                sql += ` AND (m.project_path = ? OR m.project_path IS NULL)`;
                params.push(project_path);
            }
            // Sort order
            switch (sort_by) {
                case "recent":
                    sql += ` ORDER BY m.created_at DESC`;
                    break;
                case "importance":
                    sql += ` ORDER BY m.importance DESC, fts.rank`;
                    break;
                case "access_count":
                    sql += ` ORDER BY m.access_count DESC, fts.rank`;
                    break;
                case "relevance":
                default:
                    sql += ` ORDER BY fts.rank, m.importance DESC`;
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
                    relevance_score: row.relevance_score,
                };
            });
            // Get total count for pagination
            const countSql = `
          SELECT COUNT(*) as total FROM memories m
          JOIN memories_fts fts ON m.rowid = fts.rowid
          WHERE memories_fts MATCH ?
        `;
            const countResult = db.prepare(countSql).get(ftsQuery);
            logger.info(`Search found ${results.length} results for: "${query}"`);
            return createToolResponse({
                success: true,
                query,
                total: countResult.total,
                count: results.length,
                offset,
                results,
            });
        }
        catch (error) {
            logger.error("Search failed:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
                results: [],
            });
        }
    });
}
//# sourceMappingURL=searchMemory.js.map