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

export type MemoryType = z.infer<typeof MemoryTypeSchema>;

// Task status enum
export const TaskStatusSchema = z.enum([
  "started",
  "completed",
  "failed",
  "abandoned",
]);

export type TaskStatus = z.infer<typeof TaskStatusSchema>;

// Relation type enum
export const RelationTypeSchema = z.enum([
  "related_to",
  "supersedes",
  "derived_from",
  "contradicts",
]);

export type RelationType = z.infer<typeof RelationTypeSchema>;

// Sort options
export const SortBySchema = z.enum(["relevance", "recent", "importance", "access_count"]);

export type SortBy = z.infer<typeof SortBySchema>;

// Memory interface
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

// Memory relation interface
export interface MemoryRelation {
  source_id: string;
  target_id: string;
  relation_type: RelationType;
  strength: number;
  created_at: string;
}

// Task history interface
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

// Session interface
export interface Session {
  id: string;
  started_at: string;
  ended_at: string | null;
  context: Record<string, unknown> | null;
  memories_loaded: number;
  memories_saved: number;
}

// Stats interface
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

// Database row types (raw from SQLite)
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

// Tool response helper - must include index signature for MCP SDK compatibility
export interface ToolResponse {
  [x: string]: unknown;
  content: Array<{
    type: "text";
    text: string;
  }>;
}

export function createToolResponse(data: unknown): ToolResponse {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

// Helper to parse memory row to Memory object
export function parseMemoryRow(row: MemoryRow): Memory {
  return {
    ...row,
    type: row.type as MemoryType,
    metadata: JSON.parse(row.metadata || "{}"),
  };
}

// Helper to parse task history row
export function parseTaskHistoryRow(row: TaskHistoryRow): TaskHistory {
  return {
    ...row,
    status: row.status as TaskStatus,
    files_modified: row.files_modified ? JSON.parse(row.files_modified) : null,
    learnings: row.learnings ? JSON.parse(row.learnings) : null,
    memory_refs: row.memory_refs ? JSON.parse(row.memory_refs) : null,
  };
}
