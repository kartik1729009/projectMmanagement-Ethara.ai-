import type { Request, Response } from "express";
import { prisma } from "../../config/db.js";
import { sendResponse } from "../../utils/response.js";
import * as logger from "../../utils/loggers.js";

import {
    createTaskSchema,
    updateTaskSchema,
    taskIdSchema,
} from "./task.schema.js";
export const getUserByEmail = async (email: string) => {
    return await prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
};
const getMembership = async (userId: string, projectId: string) => {
    return prisma.projectMember.findUnique({
        where: {
            userId_projectId: {
                userId,
                projectId,
            },
        },
    });
};

export const createTask = async (req: Request, res: Response) => {
    try {
        const parsed = createTaskSchema.safeParse(req.body);

        if (!parsed.success) {
            console.log(parsed.error.flatten());

            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
                error: parsed.error.flatten(),
            });
        }

        const {
            title,
            description,
            dueDate,
            projectId,
            assignedTo, // email from frontend
        } = parsed.data;

        const userId = req.user?.userId;

        // 1. check project membership
        const member = await getMembership(userId, projectId);

        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }

        // 2. resolve email → userId safely
        let assignedUserId: string | null = null;

        if (assignedTo) {
            const user = await getUserByEmail(assignedTo);

            if (!user) {
                return sendResponse(res, 404, {
                    success: false,
                    message: "Assigned user not found",
                });
            }

            assignedUserId = user.id;
        }

        // 3. create task (Prisma-safe)
        const task = await prisma.task.create({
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

        return sendResponse(res, 201, {
            success: true,
            message: "Task created",
            data: task,
        });

    } catch (err) {
        console.error("🔥 FULL PRISMA ERROR:", err);

        return res.status(500).json({
            success: false,
            message: "Task creation failed",
            error: err,
        });
    }
};
export const getProjectTasks = async (req: Request, res: Response) => {
    try {
        const projectId = Array.isArray(req.params.projectId)
            ? req.params.projectId[0]
            : req.params.projectId;
        const userId = req.user?.userId;
        if (!projectId) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid projectId",
            });
        }
        const member = await getMembership(userId, projectId);

        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        const tasks = await prisma.task.findMany({
            where: { projectId },
            include: {
                assignee: true,
                project: true,
            },
        });
        return sendResponse(res, 200, {
            success: true,
            message: "Tasks fetched",
            data: tasks,
        });
    } catch (err) {
        logger.apiLogger.error("Fetch tasks failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};

export const getTaskById = async (req: Request, res: Response) => {
    try {
        const parsed = taskIdSchema.safeParse(req.params);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid task id",
            });
        }

        const { taskId } = parsed.data;
        const userId = req.user?.userId;

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { project: true, assignee: true },
        });

        if (!task) {
            return sendResponse(res, 404, {
                success: false,
                message: "Task not found",
            });
        }

        const member = await getMembership(userId, task.projectId);

        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }

        return sendResponse(res, 200, {
            success: true,
            message: "Task fetched",
            data: task,
        });
    } catch (err) {
        logger.apiLogger.error("Get task failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};

export const updateTask = async (req: Request, res: Response) => {
    try {
        console.log("USER:", req.user);
        console.log("PROJECT:", req.projectId);
        const parsed = updateTaskSchema.safeParse(req.body);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }

        const { taskId, ...updateData } = parsed.data;

        const userId = req.user?.userId;
        const projectId = req.projectId; // ✅ FIX: use middleware-provided projectId

        if (!userId || !projectId) {
            return sendResponse(res, 400, {
                success: false,
                message: "Missing user or project context",
            });
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
        });

        if (!task) {
            return sendResponse(res, 404, {
                success: false,
                message: "Task not found",
            });
        }

        const member = await getMembership(userId, task.projectId);

        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }

        const data: any = {};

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

        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data,
        });

        return sendResponse(res, 200, {
            success: true,
            message: "Task updated",
            data: updatedTask,
        });

    } catch (err) {
        logger.apiLogger.error("Update task failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};

export const deleteTask = async (req: Request, res: Response) => {
    try {
        const parsed = taskIdSchema.safeParse(req.params);
        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid task id",
            });
        }
        const { taskId } = parsed.data;
        const userId = req.user?.userId;
        if (!userId) {
            return sendResponse(res, 401, {
                success: false,
                message: "Unauthorized",
            });
        }
        const task = await prisma.task.findUnique({
            where: { id: taskId },
        });
        if (!task) {
            return sendResponse(res, 404, {
                success: false,
                message: "Task not found",
            });
        }
        const member = await prisma.projectMember.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId: task.projectId,
                },
            },
        });
        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        if (member.role !== "ADMIN") {
            return sendResponse(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }
        await prisma.task.delete({
            where: { id: taskId },
        });
        return sendResponse(res, 200, {
            success: true,
            message: "Task deleted",
        });

    } catch (err) {
        logger.apiLogger.error("Delete task failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};