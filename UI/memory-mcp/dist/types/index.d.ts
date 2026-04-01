import { z } from "zod";
export declare const MemoryTypeSchema: z.ZodEnum<["code_pattern", "architecture", "task", "preference", "learning", "error", "context", "decision", "note"]>;
export type MemoryType = z.infer<typeof MemoryTypeSchema>;
export declare const TaskStatusSchema: z.ZodEnum<["started", "completed", "failed", "abandoned"]>;
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export declare const RelationTypeSchema: z.ZodEnum<["related_to", "supersedes", "derived_from", "contradicts"]>;
export type RelationType = z.infer<typeof RelationTypeSchema>;
export declare const SortBySchema: z.ZodEnum<["relevance", "recent", "importance", "access_count"]>;
export type SortBy = z.infer<typeof SortBySchema>;
export interface Memory {
    id: string;
    type: MemoryType;
    category: string;
    title: string;
    content: string;
    content_hash: string;
    metadata: Record<string, unknown>;
    importance: number;
    access_count: number;
    created_at: string;
    updated_at: string;
    expires_at: string | null;
    project_path: string | null;
    tags?: string[];
    relations?: MemoryRelation[];
}
export interface MemoryRelation {
    source_id: string;
    target_id: string;
    relation_type: RelationType;
    strength: number;
    created_at: string;
}
export interface TaskHistory {
    id: string;
    task_description: string;
    status: TaskStatus;
    files_modified: string[] | null;
    learnings: string[] | null;
    duration_ms: number | null;
    started_at: string;
    completed_at: string | null;
    memory_refs: string[] | null;
}
export interface Session {
    id: string;
    started_at: string;
    ended_at: string | null;
    context: Record<string, unknown> | null;
    memories_loaded: number;
    memories_saved: number;
}
export interface MemoryStats {
    total_memories: number;
    by_type: Record<string, number>;
    by_category: Record<string, number>;
    total_tasks: number;
    completed_tasks: number;
    total_tags: number;
    recent_memories: Memory[];
    storage_size_bytes: number;
}
export interface MemoryRow {
    id: string;
    type: string;
    category: string;
    title: string;
    content: string;
    content_hash: string;
    metadata: string;
    importance: number;
    access_count: number;
    created_at: string;
    updated_at: string;
    expires_at: string | null;
    project_path: string | null;
    rowid?: number;
}
export interface TaskHistoryRow {
    id: string;
    task_description: string;
    status: string;
    files_modified: string | null;
    learnings: string | null;
    duration_ms: number | null;
    started_at: string;
    completed_at: string | null;
    memory_refs: string | null;
}
export interface TagRow {
    id: number;
    name: string;
}
export interface ToolResponse {
    [x: string]: unknown;
    content: Array<{
        type: "text";
        text: string;
    }>;
}
export declare function createToolResponse(data: unknown): ToolResponse;
export declare function parseMemoryRow(row: MemoryRow): Memory;
export declare function parseTaskHistoryRow(row: TaskHistoryRow): TaskHistory;
//# sourceMappingURL=index.d.ts.map