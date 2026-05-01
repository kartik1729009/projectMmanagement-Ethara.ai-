"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dbLogger = exports.authLogger = exports.apiLogger = exports.appLogger = void 0;
const logger_js_1 = require("./logger.js");
exports.appLogger = (0, logger_js_1.createLogger)("APP");
exports.apiLogger = (0, logger_js_1.createLogger)("API");
exports.authLogger = (0, logger_js_1.createLogger)("AUTH");
exports.dbLogger = (0, logger_js_1.createLogger)("DATABASE");
