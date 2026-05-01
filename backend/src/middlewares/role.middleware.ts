import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { sendResponse } from "../utils/response.js";

export const requireProjectAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user?.userId;
        const projectId = req.projectId;

        if (!userId || !projectId) {
            return sendResponse(res, 400, {
                success: false,
                message: "Project ID missing from context",
            });
        }

        const member = await prisma.projectMember.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId,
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

        next();
    } catch (err) {
        return sendResponse(res, 500, {
            success: false,
            message: "requireProjectAdmin failed",
        });
    }
};