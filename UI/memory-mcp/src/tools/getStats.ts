import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type Database from "better-sqlite3";
import { logger } from "../utils/logger.js";
import { getDbPath } from "../database/index.js";
import { createToolResponse, parseMemoryRow, type MemoryRow } from "../types/index.js";
import fs from "fs";

export function registerGetStats(server: McpServer, db: Database.Database): void {
  server.tool(
    "get_stats",
    "Get statistics about the memory database. Shows total memories, breakdown by type and category, task history, and storage size.",
    {},
    async () => {
      try {
        // Total memories
        const totalMemories = db
          .prepare("SELECT COUNT(*) as count FROM memories")
          .get() as { count: number };

        // By type
        const byType = db
          .prepare(
            `
            SELECT type, COUNT(*) as count
            FROM memories
            GROUP BY type
            ORDER BY count DESC
          `
          )
          .all() as { type: string; count: number }[];

        // By category
        const byCategory = db
          .prepare(
            `
            SELECT category, COUNT(*) as count
            FROM memories
            GROUP BY category
            ORDER BY count DESC
            LIMIT 20
          `
          )
          .all() as { category: string; count: number }[];

        // Task statistics
        const totalTasks = db
          .prepare("SELECT COUNT(*) as count FROM task_history")
          .get() as { count: number };

        const completedTasks = db
          .prepare("SELECT COUNT(*) as count FROM task_history WHERE status = 'completed'")
          .get() as { count: number };

        const failedTasks = db
          .prepare("SELECT COUNT(*) as count FROM task_history WHERE status = 'failed'")
          .get() as { count: number };

        // Total tags
        const totalTags = db
          .prepare("SELECT COUNT(*) as count FROM tags")
          .get() as { count: number };

        // Most used tags
        const topTags = db
          .prepare(
            `
            SELECT t.name, COUNT(*) as usage_count
            FROM tags t
            JOIN memory_tags mt ON t.id = mt.tag_id
            GROUP BY t.id
            ORDER BY usage_count DESC
            LIMIT 10
          `
          )
          .all() as { name: string; usage_count: number }[];

        // Recent memories
        const recentMemories = db
          .prepare(
            `
            SELECT * FROM memories
            ORDER BY created_at DESC
            LIMIT 5
          `
          )
          .all() as MemoryRow[];

        // Most accessed memories
        const mostAccessed = db
          .prepare(
            `
            SELECT * FROM memories
            ORDER BY access_count DESC
            LIMIT 5
          `
          )
          .all() as MemoryRow[];

        // Highest importance memories
        const highestImportance = db
          .prepare(
            `
            SELECT * FROM memories
            WHERE importance >= 8
            ORDER BY importance DESC, access_count DESC
            LIMIT 5
          `
          )
          .all() as MemoryRow[];

        // Storage size
        let storageSizeBytes = 0;
        try {
          const dbPath = getDbPath();
          const stats = fs.statSync(dbPath);
          storageSizeBytes = stats.size;

          // Also check for WAL and SHM files
          const walPath = dbPath + "-wal";
          const shmPath = dbPath + "-shm";
          if (fs.existsSync(walPath)) {
            storageSizeBytes += fs.statSync(walPath).size;
          }
          if (fs.existsSync(shmPath)) {
            storageSizeBytes += fs.statSync(shmPath).size;
          }
        } catch {
          // Ignore file stat errors
        }

        // Average importance
        const avgImportance = db
          .prepare("SELECT AVG(importance) as avg FROM memories")
          .get() as { avg: number | null };

        logger.info("Stats retrieved");

        return createToolResponse({
          success: true,
          stats: {
            total_memories: totalMemories.count,
            by_type: Object.fromEntries(byType.map((r) => [r.type, r.count])),
            by_category: Object.fromEntries(byCategory.map((r) => [r.category, r.count])),
            tasks: {
              total: totalTasks.count,
              completed: completedTasks.count,
              failed: failedTasks.count,
              success_rate:
                totalTasks.count > 0
                  ? Math.round((completedTasks.count / totalTasks.count) * 100)
                  : 0,
            },
            tags: {
              total: totalTags.count,
              top_tags: topTags,
            },
            average_importance: avgImportance.avg ? Math.round(avgImportance.avg * 10) / 10 : 0,
            storage_size_bytes: storageSizeBytes,
            storage_size_human: formatBytes(storageSizeBytes),
            recent_memories: recentMemories.map(parseMemoryRow),
            most_accessed: mostAccessed.map(parseMemoryRow),
            highest_importance: highestImportance.map(parseMemoryRow),
          },
        });
      } catch (error) {
        logger.error("Failed to get stats:", error);
        return createToolResponse({
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
