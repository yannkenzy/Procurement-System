import Database from "better-sqlite3";
import { initializeSchema } from "./schema.js";
import { logger } from "../utils/logger.js";
import path from "path";
import fs from "fs";
let db = null;
export function getDbPath() {
    // Check environment variable first
    if (process.env.MEMORY_DB_PATH) {
        return process.env.MEMORY_DB_PATH;
    }
    // Default to data directory relative to this file
    const dataDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../data");
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    return path.join(dataDir, "memory.db");
}
export function initDatabase() {
    if (db) {
        return db;
    }
    const dbPath = getDbPath();
    logger.info(`Initializing database at: ${dbPath}`);
    // Ensure parent directory exists
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }
    try {
        db = new Database(dbPath);
        // Enable WAL mode for better concurrency
        db.pragma("journal_mode = WAL");
        db.pragma("foreign_keys = ON");
        // Initialize schema
        initializeSchema(db);
        logger.info("Database initialized successfully");
        return db;
    }
    catch (error) {
        logger.error("Failed to initialize database:", error);
        throw error;
    }
}
export function getDatabase() {
    if (!db) {
        return initDatabase();
    }
    return db;
}
export function closeDatabase() {
    if (db) {
        db.close();
        db = null;
        logger.info("Database connection closed");
    }
}
//# sourceMappingURL=index.js.map