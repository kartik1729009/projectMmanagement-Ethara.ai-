"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskIdSchema = exports.updateTaskSchema = exports.createTaskSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(2),
    description: zod_1.z.string().optional(),
    dueDate: zod_1.z.string().datetime(),
    projectId: zod_1.z.string().uuid(),
    assignedTo: zod_1.z.string().email().optional(),
});
exports.updateTaskSchema = zod_1.z.object({
    taskId: zod_1.z.string().uuid(),
    title: zod_1.z.string().min(2).optional(),
    description: zod_1.z.string().optional(),
    status: zod_1.z.nativeEnum(client_1.Status).optional(),
    dueDate: zod_1.z.string().datetime().optional(),
    assignedTo: zod_1.z.string().uuid().optional(),
});
exports.taskIdSchema = zod_1.z.object({
    taskId: zod_1.z.string().uuid(),
});
