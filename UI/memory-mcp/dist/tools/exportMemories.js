import { z } from "zod";
import { logger } from "../utils/logger.js";
import { MemoryTypeSchema, createToolResponse, parseMemoryRow } from "../types/index.js";
export function registerExportMemories(server, db) {
    server.tool("export_memories", "Export memories for backup or sharing. Returns formatted data that can be saved to a file.", {
        types: z.array(MemoryTypeSchema).optional().describe("Filter by types to export. If not specified, exports all."),
        categories: z.array(z.string()).optional().describe("Filter by categories to export"),
        format: z.enum(["json", "markdown"]).optional().describe("Export format. Default: json"),
        include_tasks: z.boolean().optional().describe("Include task history. Default: false"),
    }, async ({ types, categories, format = "json", include_tasks = false }) => {
        try {
            // Build query
            let sql = "SELECT * FROM memories WHERE 1=1";
            const params = [];
            if (types && types.length > 0) {
                sql += ` AND type IN (${types.map(() => "?").join(", ")})`;
                params.push(...types);
            }
            if (categories && categories.length > 0) {
                sql += ` AND category IN (${categories.map(() => "?").join(", ")})`;
                params.push(...categories);
            }
            sql += " ORDER BY created_at DESC";
            const memories = db.prepare(sql).all(...params);
            // Get tags for each memory
            const getMemoryTags = db.prepare(`
          SELECT t.name FROM tags t
          JOIN memory_tags mt ON t.id = mt.tag_id
          WHERE mt.memory_id = ?
        `);
            const memoriesWithTags = memories.map((row) => {
                const tags = getMemoryTags.all(row.id);
                return {
                    ...parseMemoryRow(row),
                    tags: tags.map((t) => t.name),
                };
            });
            // Get task history if requested
            let tasks = [];
            if (include_tasks) {
                tasks = db
                    .prepare(`
              SELECT * FROM task_history
              ORDER BY started_at DESC
            `)
                    .all();
            }
            if (format === "markdown") {
                const markdown = generateMarkdown(memoriesWithTags, tasks);
                logger.info(`Exported ${memories.length} memories as markdown`);
                return createToolResponse({
                    success: true,
                    format: "markdown",
                    memory_count: memories.length,
                    task_count: tasks.length,
                    content: markdown,
                });
            }
            // JSON format
            const exportData = {
                exported_at: new Date().toISOString(),
                memory_count: memoriesWithTags.length,
                task_count: tasks.length,
                filters: { types, categories },
                memories: memoriesWithTags,
                tasks: include_tasks ? tasks : undefined,
            };
            logger.info(`Exported ${memories.length} memories as JSON`);
            return createToolResponse({
                success: true,
                format: "json",
                memory_count: memories.length,
                task_count: tasks.length,
                data: exportData,
            });
        }
        catch (error) {
            logger.error("Failed to export memories:", error);
            return createToolResponse({
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });
}
function generateMarkdown(memories, tasks) {
    let md = "# Memory Export\n\n";
    md += `Exported: ${new Date().toISOString()}\n\n`;
    md += `Total memories: ${memories.length}\n\n`;
    // Group by type
    const byType = new Map();
    for (const memory of memories) {
        const existing = byType.get(memory.type) || [];
        existing.push(memory);
        byType.set(memory.type, existing);
    }
    for (const [type, typeMemories] of byType) {
        md += `## ${type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, " ")}\n\n`;
        for (const memory of typeMemories) {
            md += `### ${memory.title}\n\n`;
            md += `- **ID:** ${memory.id}\n`;
            md += `- **Category:** ${memory.category}\n`;
            md += `- **Importance:** ${memory.importance}/10\n`;
            md += `- **Created:** ${memory.created_at}\n`;
            if (memory.tags.length > 0) {
                md += `- **Tags:** ${memory.tags.join(", ")}\n`;
            }
            md += `\n${memory.content}\n\n`;
            md += "---\n\n";
        }
    }
    if (tasks.length > 0) {
        md += "## Task History\n\n";
        for (const task of tasks) {
            md += `- **${task.task_description}** (${task.status}) - ${task.started_at}\n`;
        }
    }
    return md;
}
//# sourceMappingURL=exportMemories.js.map