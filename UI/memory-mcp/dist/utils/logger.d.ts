/**
 * Logger utility for MCP server
 * Uses stderr for logging since stdout is reserved for MCP protocol communication
 */
export declare const logger: {
    debug(message: string, ...args: unknown[]): void;
    info(message: string, ...args: unknown[]): void;
    warn(message: string, ...args: unknown[]): void;
    error(message: string, ...args: unknown[]): void;
};
//# sourceMappingURL=logger.d.ts.map