"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendResponse = void 0;
const sendResponse = (res, statusCode, { success, message, data, error, }) => {
    const response = {
        success,
        message,
        timestamp: new Date().toISOString(),
    };
    if (success && data !== undefined) {
        response.data = data;
    }
    if (!success && process.env.NODE_ENV === "development") {
        response.error =
            error instanceof Error ? error.message : error;
    }
    return res.status(statusCode).json(response);
};
exports.sendResponse = sendResponse;
