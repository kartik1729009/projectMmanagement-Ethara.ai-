import { Router } from "express";
import authRouter from "../modules/auth/auth.routes.js";
import projectRouter from "../modules/project/project.routes.js";
import taskRouter from "../modules/task/task.routes.js";
const router = Router();
router.use("/auth", authRouter);
router.use("/projects", projectRouter);
router.use("/tasks", taskRouter);
export default router;