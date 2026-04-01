import { z } from "zod";
import { logger } from "../utils/logger.js";
import { MemoryTypeSchema, createToolResponse, parseMemoryRow, } from "../types/index.js";
export function registerLoadContext(server, db) {
    server.tool("load_context", "Load relevant memories BEFORE starting a task. Returns memories ranked by importance and relevance. Call this at the beginning of each session or task to get context from previous work.", {
        query: z.string().optional().describe("Search query to find relevant context. If not provided, returns recent high-importance memories."),
        types: z.array(MemoryTypeSchema).optional().describe("Filter by memory types"),
        tags: z.array(z.string()).optional().describe("Filter by tags"),
        limit: z.number().min(1).max(100).optional().describe("Max memories to return. Default: 20"),
        project_path: z.string().optional().describe("Scope to specific project path"),
    }, async ({ query, types, tags, limit = 20, project_path }) => {
        try {
            let memories = [];
            if (query) {
                // Full-text search
                const ftsQuery = query
                    .split(/\s+/)
                    .map((term) => `"${term}"*`)
                    .join(" OR ");
                let sql = `
            SELECT m.*, fts.rank
            FROM memories m
            JOIN memories_fts fts ON m.rowid = fts.rowid
            WHERE memories_fts MATCH ?
          `;
                const params = [ftsQuery];
                if (types && types.length > 0) {
                    sql += ` AND m.type IN (${types.map(() => "?").join(", ")})`;
                    params.push(...types);
                }
                if (project_path) {
                    sql += ` AND (m.project_path = ? OR m.project_path IS NULL)`;
                    params.push(project_path);
                }
                sql += `
            ORDER BY fts.rank, m.importance DESC, m.access_count DESC
            LIMIT ?
          `;
                params.push(limit);
                memories = db.prepare(sql).all(...params);
            }
            else {
                // No query - return recent important memories
                let sql = `
            SELECT * FROM memories
            WHERE (expires_at IS NULL OR expires_at > datetime('now'))
          `;
                const params = [];
                if (types && types.length > 0) {
                    sql += ` AND type IN (${types.map(() => "?").join(", ")})`;
                    params.push(...types);
                }
                if (project_path) {
                    sql += ` AND (project_path = ? OR project_path IS NULL)`;
                    params.push(project_path);
                }
                sql += `
            ORDER BY importance DESC, access_count DESC, created_at DESC
            LIMIT ?
          `;
                params.push(limit);
                memories = db.prepare(sql).all(...params);
            }
            // Filter by tags if specified
            if (tags && tags.length > 0) {
                const memoryIds = memories.map((m) => m.id);
                if (memoryIds.length > 0) {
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
            }
            // Update access counts
            if (memories.length > 0) {
                const updateAccess = db.prepare("UPDATE memories SET access_count = access_count + 1 WHERE id = ?");
                for (const memory of memories) {
                    updateAccess.run(memory.id);
                }
            }
            // Get tags for each memory
            const getMemoryTags = db.prepare(`
          SELECT t.name FROM tags t
          JOIN memory_tags mt ON t.id = mt.tag_id
          WHERE mt.memory_id = ?
        `);
            const result = memories.map((row) => {
                const parsed = parseMemoryRow(row);
                const memoryTags = getMemoryTags.all(row.id);
                return {
                    ...parsed,
                    tags: memoryTags.map((t) => t.name),
                };
            });
            logger.info(`Loaded ${result.length} memories${query ? ` for query: "${query}"` : ""}`);
            return createToolResponse({
                success: true,
                count: result.length,
                query: query || null,
                memories: result,
            });
        }
        catch (error) {
            logger.error("Failed to load context:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
                memories: [],
            });
        }
    });
}
//# sourceMappingURL=loadContext.js.map