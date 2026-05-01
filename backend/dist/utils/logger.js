"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLogger = exports.Logger = void 0;
class Logger {
    constructor(context) {
        this.context = context;
    }
    format(level, message, meta) {
        return JSON.stringify({
            timestamp: new Date().toISOString(),
            level,
            context: this.context,
            message,
            ...(meta && { meta })
        });
    }
    info(message, meta) {
        console.log(this.format("INFO", message, meta));
    }
    warn(message, meta) {
        console.warn(this.format("WARN", message, meta));
    }
    error(message, error, meta) {
        console.error(this.format("ERROR", message, {
            error: error instanceof Error ? error.message : error,
            ...meta
        }));
    }
    debug(message, meta) {
        if (process.env.NODE_ENV !== "production") {
            console.debug(this.format("DEBUG", message, meta));
        }
    }
}
exports.Logger = Logger;
const createLogger = (context) => {
    return new Logger(context);
};
exports.createLogger = createLogger;
