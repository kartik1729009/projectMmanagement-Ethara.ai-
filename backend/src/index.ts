import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import * as logger from "./utils/loggers.js";
const app = express();
app.use(
    cors({
        origin: "*", 
        credentials: true,
    })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running 🚀",
    });
});
app.use("/api", routes);
app.use((err: any, req: any, res: any, next: any) => {
    logger.apiLogger.error("Unhandled Error", {
        error: err,
        path: req.path,
    });

    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
});

const PORT = env.PORT || 5000;
app.listen(PORT, () => {
    logger.apiLogger.info(`🚀 Server running on port ${PORT}`);
});