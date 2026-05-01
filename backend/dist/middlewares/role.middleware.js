"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireProjectAdmin = void 0;
const db_js_1 = require("../config/db.js");
const response_js_1 = require("../utils/response.js");
const requireProjectAdmin = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const projectId = req.projectId;
        if (!userId || !projectId) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Project ID missing from context",
            });
        }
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
                message: "Not a project member",
            });
        }
        if (member.role !== "ADMIN") {
            return (0, response_js_1.sendResponse)(res, 403, {
                success: false,
                message: "Admin access required",
            });
        }
        next();
    }
    catch (err) {
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "requireProjectAdmin failed",
        });
    }
};
exports.requireProjectAdmin = requireProjectAdmin;
