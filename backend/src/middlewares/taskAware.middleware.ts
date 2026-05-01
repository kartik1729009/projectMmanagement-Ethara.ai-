import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { sendResponse } from "../utils/response.js";

export const taskAwareMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const taskId =
            req.params?.taskId ||
            req.body?.taskId ||
            req.query?.taskId;

        if (!taskId) {
            return sendResponse(res, 400, {
                success: false,
                message: "taskId is required",
            });
        }

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            select: {
                id: true,
                projectId: true,
                assignedTo: true,
            },
        });

        if (!task) {
            return sendResponse(res, 404, {
                success: false,
                message: "Task not found",
            });
        }

        req.task = task;
        req.projectId = task.projectId;

        next();
    } catch (err) {
        console.error("taskAwareMiddleware error:", err);

        return sendResponse(res, 500, {
            success: false,
            message: "Task middleware error",
        });
    }
};