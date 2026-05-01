import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload, SignOptions } from "jsonwebtoken";
import { sendResponse } from "../utils/response.js";
import * as loggers from "../utils/loggers.js";
import { env } from "../config/env.js";
const JWT_SECRET = env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
}
const SECRET: string = JWT_SECRET;
export function auth(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authHeader = req.headers["authorization"];
        if (!authHeader) {
            loggers.apiLogger.warn("No Authorization header", {
                path: req.path,
            });
            return sendResponse(res, 401, {
                success: false,
                message: "Unauthorized: No token provided",
            });
        }

        const tokenParts = authHeader.split(" ");

        if (tokenParts.length !== 2 || tokenParts[0] !== "Bearer") {
            loggers.apiLogger.warn("Invalid Authorization format", {
                path: req.path,
            });

            return sendResponse(res, 401, {
                success: false,
                message: "Unauthorized: Invalid token format",
            });
        }

        const token = tokenParts[1]!;

        const decoded = jwt.verify(token, SECRET);

        if (typeof decoded === "string") {
            return sendResponse(res, 401, {
                success: false,
                message: "Unauthorized: Invalid token",
            });
        }

        req.user = decoded;
        next();

    } catch (err: any) {
        loggers.apiLogger.warn("JWT verification failed", {
            path: req.path,
            error: err.message,
        });

        return sendResponse(res, 401, {
            success: false,
            message: "Unauthorized: Invalid or expired token",
            error: err,
        });
    }
}

export function generateToken(
    payload: Record<string, unknown>,
    expiresIn: string = "1h"
): string {
    const options: SignOptions = { expiresIn: expiresIn as any };
    return jwt.sign(payload, SECRET, options);
}