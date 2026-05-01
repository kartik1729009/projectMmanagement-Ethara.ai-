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
exports.deleteProject = exports.updateProject = exports.addMember = exports.getProjectById = exports.getUserProjects = exports.createProject = void 0;
const db_js_1 = require("../../config/db.js");
const response_js_1 = require("../../utils/response.js");
const logger = __importStar(require("../../utils/loggers.js"));
const project_schema_js_1 = require("./project.schema.js");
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
const createProject = async (req, res) => {
    try {
        const parsed = project_schema_js_1.createProjectSchema.safeParse(req.body);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { name } = parsed.data;
        const userId = req.user?.userId;
        const project = await db_js_1.prisma.project.create({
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
        return (0, response_js_1.sendResponse)(res, 201, {
            success: true,
            message: "Project created",
            data: project,
        });
    }
    catch (err) {
        logger.apiLogger.error("Create project failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.createProject = createProject;
const getUserProjects = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const projects = await db_js_1.prisma.project.findMany({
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
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Projects fetched",
            data: projects,
        });
    }
    catch (err) {
        logger.apiLogger.error("Fetch projects failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.getUserProjects = getUserProjects;
const getProjectById = async (req, res) => {
    try {
        const parsed = project_schema_js_1.projectIdSchema.safeParse(req.params);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid project id",
            });
        }
        const { projectId } = parsed.data;
        const userId = req.user?.userId;
        const member = await getMembership(userId, projectId);
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Not a project member",
            });
        }
        const project = await db_js_1.prisma.project.findUnique({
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
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "Project not found",
            });
        }
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Project fetched",
            data: project,
        });
    }
    catch (err) {
        logger.apiLogger.error("Get project failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.getProjectById = getProjectById;
const getUserByEmail = async (email) => {
    return await db_js_1.prisma.user.findUnique({
        where: { email },
        select: {
            id: true,
            email: true,
            name: true,
        },
    });
};
const addMember = async (req, res) => {
    try {
        const parsed = project_schema_js_1.addMemberSchema.safeParse(req.body);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { projectId, email, role } = parsed.data;
        const requesterId = req.user?.userId;
        const member = await getMembership(requesterId, projectId);
        if (!member || member.role !== "ADMIN") {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }
        // 🔥 NEW: fetch user by email
        const user = await db_js_1.prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
            },
        });
        if (!user) {
            return (0, response_js_1.sendResponse)(res, 404, {
                success: false,
                message: "User not found",
            });
        }
        const newMember = await db_js_1.prisma.projectMember.create({
            data: {
                projectId,
                userId: user.id, // 🔥 converted here
                role,
            },
        });
        return (0, response_js_1.sendResponse)(res, 201, {
            success: true,
            message: "Member added",
            data: newMember,
        });
    }
    catch (err) {
        logger.apiLogger.error("Add member failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.addMember = addMember;
const updateProject = async (req, res) => {
    try {
        const parsed = project_schema_js_1.updateProjectSchema.safeParse(req.body);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { projectId, name } = parsed.data;
        const userId = req.user?.userId;
        const member = await getMembership(userId, projectId);
        if (!member || member.role !== "ADMIN") {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }
        const updated = await db_js_1.prisma.project.update({
            where: { id: projectId },
            data: { name },
        });
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Project updated",
            data: updated,
        });
    }
    catch (err) {
        logger.apiLogger.error("Update project failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.updateProject = updateProject;
const deleteProject = async (req, res) => {
    try {
        // 1. validate projectId
        const parsed = project_schema_js_1.projectIdSchema.safeParse(req.params);
        if (!parsed.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid project id",
            });
        }
        const { projectId } = parsed.data;
        // 2. get user
        const userId = req.user?.userId;
        if (!userId) {
            return (0, response_js_1.sendResponse)(res, 401, {
                success: false,
                message: "Unauthorized",
            });
        }
        // 3. check membership
        const member = await db_js_1.prisma.projectMember.findUnique({
            where: {
                userId_projectId: {
                    userId,
                    projectId,
                },
            },
        });
        if (!member) {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Access denied: not a project member",
            });
        }
        // 4. ONLY ADMIN CAN DELETE
        if (member.role !== "ADMIN") {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Only admin can delete this project",
            });
        }
        // 5. FIX: delete children first (FOREIGN KEY FIX)
        await db_js_1.prisma.$transaction(async (tx) => {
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
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Project deleted successfully",
        });
    }
    catch (err) {
        console.error("DELETE PROJECT ERROR:", err);
        logger.apiLogger.error("Delete project failed", { err });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
        });
    }
};
exports.deleteProject = deleteProject;
