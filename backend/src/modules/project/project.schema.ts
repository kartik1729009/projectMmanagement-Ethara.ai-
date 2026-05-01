import { z } from "zod";
import { Role } from "@prisma/client";

export const createProjectSchema = z.object({
    name: z.string().min(2),
});

export const addMemberSchema = z.object({
    projectId: z.string(),
    email: z.string().email(),
    role: z.enum(["ADMIN", "MEMBER"]),
});

export const updateProjectSchema = z.object({
    projectId: z.string().uuid(),
    name: z.string().min(2),
});

export const projectIdSchema = z.object({
    projectId: z.string().uuid(),
});