import crypto from "crypto";

/**
 * Generate a SHA-256 hash of the content for deduplication
 */
export function generateHash(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

/**
 * Generate a unique ID for memories and tasks
 */
export function generateId(prefix: string = "mem"): string {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString("hex");
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Generate a session ID
 */
export function generateSessionId(): string {
  return generateId("ses");
}

/**
 * Generate a task ID
 */
export function generateTaskId(): string {
  return generateId("task");
}
