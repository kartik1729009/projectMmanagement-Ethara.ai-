import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const envSchema = z.object({
    PORT: z.string().optional(),
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(1),
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error("Invalid environment variables:", parsed.error.format());
    process.exit(1);
}
export const env = {
    PORT: parsed.data.PORT || "5000",
    DATABASE_URL: parsed.data.DATABASE_URL,
    JWT_SECRET: parsed.data.JWT_SECRET,
    NODE_ENV: parsed.data.NODE_ENV,
};