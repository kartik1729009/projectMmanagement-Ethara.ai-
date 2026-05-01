"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.updateTask = exports.getTaskById = exports.getProjectTasks = exports.createTask = exports.getUserByEmail = void 0;
const db_js_1 = require("../../config/db.js");
const response_js_1 = require("../../utils/response.js");
const logger = __importStar(require("../../utils/loggers.js"));
const task_schema_js_1 = require("./task.schema.js");
const getUserByEmail = async (email) => {
    return await db_js_1.prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
};
exports.getUserByEmail = getUserByEmail;
const getMembership = async (userId, projectId) => {
    return db_js_1.prisma.projectMember.findUnique({
        where: {
            userId_projectId: {
                userId,
                projectId,
            },
        },
    });
};
const createTask = async (req, res) => {
    try {
        const parsed = task_schema_js_1.createTaskSchema.safeParse(req.body);
        if (!parsed.success) {
            console.log(parsed.error.flatten());
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
                error: parsed.error.flatten(),
            });
        }
        const { title, description, dueDate, projectId, assignedTo, // email from frontend
         } = parsed.data;
        const userId = req.user?.userId;
        // 1. check project membership
        const member = await getMembership(userId, projectId);
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        // 2. resolve email → userId safely
        let assignedUserId = null;
        if (assignedTo) {
            const user = await (0, exports.getUserByEmail)(assignedTo);
            if (!user) {
                return (0, response_js_1.sendResponse)(res, 404, {
                    success: false,
                    message: "Assigned user not found",
                });
            }
            assignedUserId = user.id;
        }
        // 3. create task (Prisma-safe)
        const task = await db_js_1.prisma.task.create({
            data: {
                title,
                description: description ?? null,
                dueDate: new Date(dueDate),
                projectId,
                assignedTo: assignedUserId, // MUST be userId or null
            },
        });
        logger.apiLogger.info("Task created successfully", {
            taskId: task.id,
        });
        return (0, response_js_1.sendResponse)(res, 201, {
            success: true,
            message: "Task created",
            data: task,
        });
    }
    catch (err) {
        console.error("🔥 FULL PRISMA ERROR:", err);
        return res.status(500).json({
            success: false,
            message: "Task creation failed",
            error: err,
        });
    }
};
exports.createTask = createTask;
const getProjectTasks = async (req, res) => {
    try {
        const projectId = Array.isArray(req.params.projectId)
            ? req.params.projectId[0]
            : req.params.projectId;
        const userId = req.user?.userId;
        if (!projectId) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid projectId",
            });
        }
        const member = await getMembership(userId, projectId);
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        const tasks = await db_js_1.prisma.task.findMany({
            where: { projectId },
            include: {
                assignee: true,
                project: true,
            },
        });
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Tasks fetched",
            data: tasks,
        });
    }
    catch (err) {
        logger.apiLogger.error("Fetch tasks failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.getProjectTasks = getProjectTasks;
const getTaskById = async (req, res) => {
    try {
        const parsed = task_schema_js_1.taskIdSchema.safeParse(req.params);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid task id",
            });
        }
        const { taskId } = parsed.data;
        const userId = req.user?.userId;
        const task = await db_js_1.prisma.task.findUnique({
            where: { id: taskId },
            include: { project: true, assignee: true },
        });
        if (!task) {
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "Task not found",
            });
        }
        const member = await getMembership(userId, task.projectId);
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Task fetched",
            data: task,
        });
    }
    catch (err) {
        logger.apiLogger.error("Get task failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.getTaskById = getTaskById;
const updateTask = async (req, res) => {
    try {
        console.log("USER:", req.user);
        console.log("PROJECT:", req.projectId);
        const parsed = task_schema_js_1.updateTaskSchema.safeParse(req.body);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { taskId, ...updateData } = parsed.data;
        const userId = req.user?.userId;
        const projectId = req.projectId; // ✅ FIX: use middleware-provided projectId
        if (!userId || !projectId) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Missing user or project context",
            });
        }
        const task = await db_js_1.prisma.task.findUnique({
            where: { id: taskId },
        });
        if (!task) {
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "Task not found",
            });
        }
        const member = await getMembership(userId, task.projectId);
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        const data = {};
        if (updateData.title !== undefined)
            data.title = updateData.title;
        if (updateData.description !== undefined)
            data.description = updateData.description;
        if (updateData.status !== undefined)
            data.status = updateData.status;
        if (updateData.assignedTo !== undefined)
            data.assignedTo = updateData.assignedTo;
        if (updateData.dueDate !== undefined)
            data.dueDate = new Date(updateData.dueDate);
        const updatedTask = await db_js_1.prisma.task.update({
            where: { id: taskId },
            data,
        });
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Task updated",
            data: updatedTask,
        });
    }
    catch (err) {
        logger.apiLogger.error("Update task failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.updateTask = updateTask;
const deleteTask = async (req, res) => {
    try {
        const parsed = task_schema_js_1.taskIdSchema.safeParse(req.params);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid task id",
            });
        }
        const { taskId } = parsed.data;
        const userId = req.user?.userId;
        if (!userId) {
            return (0, response_js_1.sendResponse)(res, 401, {
                success: false,
                message: "Unauthorized",
            });
        }
        const task = await db_js_1.prisma.task.findUnique({
            where: { id: taskId },
        });
        if (!task) {
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "Task not found",
            });
        }
        const member = await db_js_1.prisma.projectMember.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId: task.projectId,
                },
            },
        });
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        if (member.role !== "ADMIN") {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }
        await db_js_1.prisma.task.delete({
            where: { id: taskId },
        });
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Task deleted",
        });
    }
    catch (err) {
        logger.apiLogger.error("Delete task failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.deleteTask = deleteTask;
