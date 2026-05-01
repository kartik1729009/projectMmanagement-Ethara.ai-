import type { Response } from "express";
type ApiResponse<T = unknown> = {
    success: boolean;
    message: string;
    data?: T;
    error?: unknown;
    timestamp: string;
};
export const sendResponse = <T = unknown>(
    res: Response,
    statusCode: number,
    {
        success,
        message,
        data,
        error,
    }: {
        success: boolean;
        message: string;
        data?: T;
        error?: unknown;
    }
) => {
    const response: ApiResponse<T> = {
        success,
        message,
        timestamp: new Date().toISOString(),
    };
    if (success && data !== undefined) {
        response.data = data;
    }
    if (!success && process.env.NODE_ENV === "development") {
        response.error =
            error instanceof Error ? error.message : error;
    }
    return res.status(statusCode).json(response);
};