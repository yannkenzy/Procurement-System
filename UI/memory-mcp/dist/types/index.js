import { z } from "zod";
// Memory types enum
export const MemoryTypeSchema = z.enum([
    "code_pattern",
    "architecture",
    "task",
    "preference",
    "learning",
    "error",
    "context",
    "decision",
    "note",
]);
// Task status enum
export const TaskStatusSchema = z.enum([
    "started",
    "completed",
    "failed",
    "abandoned",
]);
// Relation type enum
export const RelationTypeSchema = z.enum([
    "related_to",
    "supersedes",
    "derived_from",
    "contradicts",
]);
// Sort options
export const SortBySchema = z.enum(["relevance", "recent", "importance", "access_count"]);
export function createToolResponse(data) {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(data, null, 2),
            },
        ],
    };
}
// Helper to parse memory row to Memory object
export function parseMemoryRow(row) {
    return {
        ...row,
        type: row.type,
        metadata: JSON.parse(row.metadata || "{}"),
    };
}
// Helper to parse task history row
export function parseTaskHistoryRow(row) {
    return {
        ...row,
        status: row.status,
        files_modified: row.files_modified ? JSON.parse(row.files_modified) : null,
        learnings: row.learnings ? JSON.parse(row.learnings) : null,
        memory_refs: row.memory_refs ? JSON.parse(row.memory_refs) : null,
    };
}
//# sourceMappingURL=index.js.map