import { createLogger } from "./logger.js";
export const appLogger = createLogger("APP");
export const apiLogger = createLogger("API");
export const authLogger = createLogger("AUTH");
export const dbLogger = createLogger("DATABASE");
