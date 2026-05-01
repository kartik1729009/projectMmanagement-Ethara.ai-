import { z } from "zod";
import { Status } from "@prisma/client";

export const createTaskSchema = z.object({
    title: z.string().min(2),
    description: z.string().optional(),
    dueDate: z.string().datetime(),
    projectId: z.string().uuid(),
    assignedTo: z.string().email().optional(),
});

export const updateTaskSchema = z.object({
    taskId: z.string().uuid(),
    title: z.string().min(2).optional(),
    description: z.string().optional(),
    status: z.nativeEnum(Status).optional(),
    dueDate: z.string().datetime().optional(),
    assignedTo: z.string().uuid().optional(),
});

export const taskIdSchema = z.object({
    taskId: z.string().uuid(),
});