import { z } from "zod";
import { generateId, generateHash } from "../utils/hash.js";
import { logger } from "../utils/logger.js";
import { TaskStatusSchema, MemoryTypeSchema, createToolResponse, } from "../types/index.js";
const SaveMemorySchema = z.object({
    type: MemoryTypeSchema,
    category: z.string(),
    title: z.string(),
    content: z.string(),
    tags: z.array(z.string()).optional(),
    importance: z.number().min(1).max(10).optional(),
});
export function registerCompleteTask(server, db) {
    server.tool("complete_task", "Record task completion and save learnings. Call this when finishing a task to capture what was learned, what files were modified, and any insights for future reference.", {
        task_id: z.string().describe("Task ID from start_task"),
        status: TaskStatusSchema.describe("Final status: completed, failed, or abandoned"),
        files_modified: z.array(z.string()).optional().describe("List of file paths that were modified"),
        learnings: z.array(z.string()).optional().describe("Things learned during this task - will be saved as memories"),
        save_memories: z.array(SaveMemorySchema).optional().describe("Additional memories to save from this task"),
    }, async ({ task_id, status, files_modified, learnings, save_memories }) => {
        try {
            // Verify task exists
            const task = db
                .prepare("SELECT * FROM task_history WHERE id = ?")
                .get(task_id);
            if (!task) {
                return createToolResponse({
                    success: false,
                    error: `Task not found: ${task_id}`,
                });
            }
            // Calculate duration
            const startTime = new Date(task.started_at).getTime();
            const endTime = Date.now();
            const durationMs = endTime - startTime;
            // Update task record
            db.prepare(`
          UPDATE task_history
          SET status = ?,
              files_modified = ?,
              learnings = ?,
              duration_ms = ?,
              completed_at = datetime('now')
          WHERE id = ?
        `).run(status, files_modified ? JSON.stringify(files_modified) : null, learnings ? JSON.stringify(learnings) : null, durationMs, task_id);
            const savedMemoryIds = [];
            // Auto-save learnings as memories
            if (learnings && learnings.length > 0) {
                for (const learning of learnings) {
                    const id = generateId("mem");
                    const contentHash = generateHash(learning);
                    // Check for duplicate
                    const existing = db
                        .prepare("SELECT id FROM memories WHERE content_hash = ?")
                        .get(contentHash);
                    if (!existing) {
                        db.prepare(`
                INSERT INTO memories (id, type, category, title, content, content_hash, importance, metadata)
                VALUES (?, 'learning', 'task-learnings', ?, ?, ?, 6, ?)
              `).run(id, learning.slice(0, 100) + (learning.length > 100 ? "..." : ""), learning, contentHash, JSON.stringify({ task_id, task_description: task.task_description }));
                        savedMemoryIds.push(id);
                    }
                }
            }
            // Save additional memories
            if (save_memories && save_memories.length > 0) {
                for (const mem of save_memories) {
                    const id = generateId("mem");
                    const contentHash = generateHash(mem.content);
                    // Check for duplicate
                    const existing = db
                        .prepare("SELECT id FROM memories WHERE content_hash = ?")
                        .get(contentHash);
                    if (!existing) {
                        db.prepare(`
                INSERT INTO memories (id, type, category, title, content, content_hash, importance, metadata)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              `).run(id, mem.type, mem.category, mem.title, mem.content, contentHash, mem.importance || 5, JSON.stringify({ task_id }));
                        // Handle tags
                        if (mem.tags && mem.tags.length > 0) {
                            const insertTag = db.prepare("INSERT OR IGNORE INTO tags (name) VALUES (?)");
                            const getTagId = db.prepare("SELECT id FROM tags WHERE name = ?");
                            const insertMemoryTag = db.prepare("INSERT INTO memory_tags (memory_id, tag_id) VALUES (?, ?)");
                            for (const tag of mem.tags) {
                                insertTag.run(tag);
                                const tagRow = getTagId.get(tag);
                                if (tagRow) {
                                    insertMemoryTag.run(id, tagRow.id);
                                }
                            }
                        }
                        savedMemoryIds.push(id);
                    }
                }
            }
            // Update memory refs in task
            if (savedMemoryIds.length > 0) {
                const existingRefs = task.memory_refs ? JSON.parse(task.memory_refs) : [];
                const allRefs = [...existingRefs, ...savedMemoryIds];
                db.prepare("UPDATE task_history SET memory_refs = ? WHERE id = ?").run(JSON.stringify(allRefs), task_id);
            }
            logger.info(`Task completed: ${task_id} - ${status}`);
            return createToolResponse({
                success: true,
                task_id,
                status,
                duration_ms: durationMs,
                duration_human: formatDuration(durationMs),
                files_modified: files_modified || [],
                learnings_saved: learnings?.length || 0,
                memories_saved: savedMemoryIds,
                message: `Task ${status}. ${savedMemoryIds.length} memories saved.`,
            });
        }
        catch (error) {
            logger.error("Failed to complete task:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
}
//# sourceMappingURL=completeTask.js.map