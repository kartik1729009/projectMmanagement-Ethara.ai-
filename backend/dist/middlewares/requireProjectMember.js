"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireProjectMember = void 0;
const db_js_1 = require("../config/db.js");
const response_js_1 = require("../utils/response.js");
const requireProjectMember = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const projectId = req.params.projectId ||
            req.body.projectId ||
            req.projectId;
        if (!userId || !projectId) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Missing userId or projectId",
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
                message: "Access denied: Not a project member",
            });
        }
        req.projectRole = member.role;
        next();
    }
    catch (err) {
        console.error("requireProjectMember error:", err);
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "requireProjectMember failed",
            error: err,
        });
    }
};
exports.requireProjectMember = requireProjectMember;
