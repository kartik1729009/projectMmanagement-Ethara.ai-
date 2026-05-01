"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectIdSchema = exports.updateProjectSchema = exports.addMemberSchema = exports.createProjectSchema = void 0;
const zod_1 = require("zod");
exports.createProjectSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
});
exports.addMemberSchema = zod_1.z.object({
    projectId: zod_1.z.string(),
    email: zod_1.z.string().email(),
    role: zod_1.z.enum(["ADMIN", "MEMBER"]),
});
exports.updateProjectSchema = zod_1.z.object({
    projectId: zod_1.z.string().uuid(),
    name: zod_1.z.string().min(2),
});
exports.projectIdSchema = zod_1.z.object({
    projectId: zod_1.z.string().uuid(),
});
