import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { sendResponse } from "../utils/response.js";

export const requireProjectMember = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user?.userId;

        const projectId =
    req.params.projectId ||
    req.body.projectId ||
    req.projectId;

if (!userId || !projectId) {
    return sendResponse(res, 400, {
        success: false,
        message: "Missing userId or projectId",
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
                message: "Access denied: Not a project member",
            });
        }

        req.projectRole = member.role;
        next();
    } catch (err) {
        console.error("requireProjectMember error:", err);

        return sendResponse(res, 500, {
            success: false,
            message: "requireProjectMember failed",
            error: err,
        });
    }
};