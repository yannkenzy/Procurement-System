import { z } from "zod";
import { generateTaskId } from "../utils/hash.js";
import { logger } from "../utils/logger.js";
import { createToolResponse, parseMemoryRow } from "../types/index.js";
export function registerStartTask(server, db) {
    server.tool("start_task", "Record the start of a new task. Optionally loads relevant context automatically. Call this at the beginning of any significant work to track progress and enable learning capture.", {
        description: z.string().describe("Description of what task is being started"),
        load_relevant: z.boolean().optional().describe("Automatically load relevant context based on task description. Default: true"),
        context_limit: z.number().min(1).max(50).optional().describe("Max relevant memories to load. Default: 10"),
    }, async ({ description, load_relevant = true, context_limit = 10 }) => {
        try {
            const taskId = generateTaskId();
            // Insert task record
            db.prepare(`
          INSERT INTO task_history (id, task_description, status)
          VALUES (?, ?, 'started')
        `).run(taskId, description);
            let relevantMemories = [];
            if (load_relevant) {
                // Search for relevant memories based on task description
                const searchTerms = description
                    .split(/\s+/)
                    .filter((term) => term.length > 3)
                    .slice(0, 10)
                    .map((term) => `"${term.replace(/"/g, '""')}"*`)
                    .join(" OR ");
                if (searchTerms) {
                    try {
                        const memories = db
                            .prepare(`
                  SELECT m.* FROM memories m
                  JOIN memories_fts fts ON m.rowid = fts.rowid
                  WHERE memories_fts MATCH ?
                  ORDER BY fts.rank, m.importance DESC
                  LIMIT ?
                `)
                            .all(searchTerms, context_limit);
                        relevantMemories = memories.map(parseMemoryRow);
                        // Update access counts
                        const updateAccess = db.prepare("UPDATE memories SET access_count = access_count + 1 WHERE id = ?");
                        for (const memory of memories) {
                            updateAccess.run(memory.id);
                        }
                        // Record memory refs in task
                        if (memories.length > 0) {
                            const memoryRefs = memories.map((m) => m.id);
                            db.prepare("UPDATE task_history SET memory_refs = ? WHERE id = ?").run(JSON.stringify(memoryRefs), taskId);
                        }
                    }
                    catch {
                        // FTS search might fail if no relevant terms, that's okay
                        logger.warn("No relevant context found for task");
                    }
                }
            }
            logger.info(`Task started: ${taskId} - ${description}`);
            return createToolResponse({
                success: true,
                task_id: taskId,
                description,
                started_at: new Date().toISOString(),
                relevant_context: {
                    count: relevantMemories.length,
                    memories: relevantMemories,
                },
                message: `Task started. Use task_id "${taskId}" when calling complete_task.`,
            });
        }
        catch (error) {
            logger.error("Failed to start task:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
//# sourceMappingURL=startTask.js.map