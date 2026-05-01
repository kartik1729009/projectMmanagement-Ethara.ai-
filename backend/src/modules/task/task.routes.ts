import { Router } from "express";
import {
    createTask,
    getProjectTasks,
    getTaskById,
    updateTask,
    deleteTask,
} from "./task.controller.js";

import { auth } from "../../middlewares/auth.middleware.js";
import { requireProjectMember } from "../../middlewares/requireProjectMember.js";
import { requireProjectAdmin } from "../../middlewares/role.middleware.js";
import { taskAwareMiddleware } from "../../middlewares/taskAware.middleware.js";

const taskRouter = Router();

taskRouter.use(auth);

taskRouter.post(
    "/createTask",
    requireProjectMember,
    createTask
);
taskRouter.get(
    "/getProjectTasks/:projectId",
    requireProjectMember,
    getProjectTasks
);
taskRouter.get(
    "/getTaskById/:taskId",
    requireProjectMember,
    getTaskById
);
taskRouter.put(
    "/updateTask",
    taskAwareMiddleware,
    requireProjectMember,
    updateTask
);
taskRouter.delete(
    "/deleteTask/:taskId",
    deleteTask
);
export default taskRouter;