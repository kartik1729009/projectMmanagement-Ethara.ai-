"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskAwareMiddleware = void 0;
const db_js_1 = require("../config/db.js");
const response_js_1 = require("../utils/response.js");
const taskAwareMiddleware = async (req, res, next) => {
    try {
        const taskId = req.params?.taskId ||
            req.body?.taskId ||
            req.query?.taskId;
        if (!taskId) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "taskId is required",
            });
        }
        const task = await db_js_1.prisma.task.findUnique({
            where: { id: taskId },
            select: {
                id: true,
                projectId: true,
                assignedTo: true,
            },
        });
        if (!task) {
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "Task not found",
            });
        }
        req.task = task;
        req.projectId = task.projectId;
        next();
    }
    catch (err) {
        console.error("taskAwareMiddleware error:", err);
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Task middleware error",
        });
    }
};
exports.taskAwareMiddleware = taskAwareMiddleware;
