import type { Request, Response } from "express";
import { prisma } from "../../config/db.js";
import { sendResponse } from "../../utils/response.js";
import * as logger from "../../utils/loggers.js";

import {
    createProjectSchema,
    addMemberSchema,
    updateProjectSchema,
    projectIdSchema,
} from "./project.schema.js";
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
export const createProject = async (req: Request, res: Response) => {
    try {
        const parsed = createProjectSchema.safeParse(req.body);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }

        const { name } = parsed.data;
        const userId = req.user?.userId;

        const project = await prisma.project.create({
            data: {
                name,
                createdBy: userId,
                members: {
                    create: {
                        userId,
                        role: "ADMIN",
                    },
                },
            },
            include: {
                members: true,
            },
        });

        logger.apiLogger.info("Project created");

        return sendResponse(res, 201, {
            success: true,
            message: "Project created",
            data: project,
        });
    } catch (err) {
        logger.apiLogger.error("Create project failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
export const getUserProjects = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        const projects = await prisma.project.findMany({
            where: {
                members: {
                    some: { userId },
                },
            },
            include: {
                members: true,
                tasks: true,
            },
        });

        return sendResponse(res, 200, {
            success: true,
            message: "Projects fetched",
            data: projects,
        });
    } catch (err) {
        logger.apiLogger.error("Fetch projects failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
export const getProjectById = async (req: Request, res: Response) => {
    try {
        const parsed = projectIdSchema.safeParse(req.params);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid project id",
            });
        }

        const { projectId } = parsed.data;
        const userId = req.user?.userId;

        const member = await getMembership(userId, projectId);

        if (!member) {
            return sendResponse(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }

        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
                tasks: {
                    include: {
                        assignee: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        if (!project) {
            return sendResponse(res, 404, {
                success: false,
                message: "Project not found",
            });
        }

        return sendResponse(res, 200, {
            success: true,
            message: "Project fetched",
            data: project,
        });

    } catch (err) {
        logger.apiLogger.error("Get project failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
const getUserByEmail = async (email: string) => {
    return await prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            name: true,
        },
    });
};
export const addMember = async (req: Request, res: Response) => {
    try {
        const parsed = addMemberSchema.safeParse(req.body);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { projectId, email, role } = parsed.data;
        const requesterId = req.user?.userId;

        const member = await getMembership(requesterId, projectId);

        if (!member || member.role !== "ADMIN") {
            return sendResponse(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }

        // 🔥 NEW: fetch user by email
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
            },
        });

        if (!user) {
            return sendResponse(res, 404, {
                success: false,
                message: "User not found",
            });
        }

        const newMember = await prisma.projectMember.create({
            data: {
                projectId,
                userId: user.id, // 🔥 converted here
                role,
            },
        });

        return sendResponse(res, 201, {
            success: true,
            message: "Member added",
            data: newMember,
        });

    } catch (err) {
        logger.apiLogger.error("Add member failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
export const updateProject = async (req: Request, res: Response) => {
    try {
        const parsed = updateProjectSchema.safeParse(req.body);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }

        const { projectId, name } = parsed.data;
        const userId = req.user?.userId;

        const member = await getMembership(userId, projectId);

        if (!member || member.role !== "ADMIN") {
            return sendResponse(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }

        const updated = await prisma.project.update({
            where: { id: projectId },
            data: { name },
        });

        return sendResponse(res, 200, {
            success: true,
            message: "Project updated",
            data: updated,
        });
    } catch (err) {
        logger.apiLogger.error("Update project failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};

export const deleteProject = async (req: Request, res: Response) => {
    try {
        // 1. validate projectId
        const parsed = projectIdSchema.safeParse(req.params);

        if (!parsed.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid project id",
            });
        }

        const { projectId } = parsed.data;

        // 2. get user
        const userId = req.user?.userId;

        if (!userId) {
            return sendResponse(res, 401, {
                success: false,
                message: "Unauthorized",
            });
        }

        // 3. check membership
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
                message: "Access denied: not a project member",
            });
        }

        // 4. ONLY ADMIN CAN DELETE
        if (member.role !== "ADMIN") {
            return sendResponse(res, 403, {
                success: false,
                message: "Only admin can delete this project",
            });
        }

        // 5. FIX: delete children first (FOREIGN KEY FIX)
        await prisma.$transaction(async (tx) => {
            // delete all project members first
            await tx.projectMember.deleteMany({
                where: { projectId },
            });

            // (optional but recommended) delete tasks if they exist
            await tx.task.deleteMany({
                where: { projectId },
            });

            // finally delete project
            await tx.project.delete({
                where: { id: projectId },
            });
        });

        return sendResponse(res, 200, {
            success: true,
            message: "Project deleted successfully",
        });

    } catch (err) {
        console.error("DELETE PROJECT ERROR:", err);

        logger.apiLogger.error("Delete project failed", { err });

        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
        });
    }
};