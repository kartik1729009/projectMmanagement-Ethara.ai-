import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/db.js";
import { env } from "../../config/env.js";
import { signupSchema, loginSchema } from "./auth.schema.js";
import { sendResponse } from "../../utils/response.js";
import * as logger from "../../utils/loggers.js";

export const signup = async (req: Request, res: Response) => {
    try {
        const result = signupSchema.safeParse(req.body);
        if (!result.success) {
            logger.apiLogger.warn("Signup failed: invalid input", {
                body: req.body
            });

            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }

        const { name, email, password } = result.data;

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            logger.apiLogger.warn("Signup failed: user already exists", {
                email
            });

            return sendResponse(res, 400, {
                success: false,
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });
        const token = jwt.sign(
            { userId: user.id },
            env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        logger.apiLogger.info("Signup successful");
        return sendResponse(res, 201, {
            success: true,
            message: "Signup successful",
            data: { user, token },
        });
    } catch (err) {
        logger.apiLogger.error("Signup route failed", {
            error: err,
            body: req.body
        });
        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { email, password } = result.data;
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid credentials",
            });
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return sendResponse(res, 400, {
                success: false,
                message: "Invalid credentials",
            });
        }
        const token = jwt.sign(
            { userId: user.id },
            env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        logger.apiLogger.info("login route: successfull");
        return sendResponse(res, 200, {
            success: true,
            message: "Login successful",
            data: { user, token },
        });
    } catch (err) {
        logger.apiLogger.error("login route failed", {
            error: err,
            body: req.body
        });
        return sendResponse(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};