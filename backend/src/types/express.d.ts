import type { JwtPayload } from "jsonwebtoken";

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
            projectRole?: "ADMIN" | "MEMBER";
            projectId?: string;
            task?: any;
            projectId?: string;   
            projectRole?: string;
        }
    }
}

export { };