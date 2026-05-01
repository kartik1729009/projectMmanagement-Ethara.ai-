import { Router } from "express";
import {
    createProject,
    getUserProjects,
    getProjectById,
    addMember,
    updateProject,
    deleteProject,
} from "./project.controller.js";

import { auth } from "../../middlewares/auth.middleware.js";
import { requireProjectMember } from "../../middlewares/requireProjectMember.js";
import { requireProjectAdmin } from "../../middlewares/role.middleware.js";

const projectRouter = Router();

projectRouter.use(auth);

projectRouter.post("/createProject", createProject);
projectRouter.get("/getUserProjects", getUserProjects);
projectRouter.get(
    "/getProjectById/:projectId",
    requireProjectMember,
    getProjectById
);
projectRouter.post(
    "/addMember",
    requireProjectMember,
    requireProjectAdmin,
    addMember
);
projectRouter.put(
    "/updateProject",
    requireProjectMember,
    requireProjectAdmin,
    updateProject
);
projectRouter.delete(
    "/deleteProject/:projectId",
    deleteProject
);

export default projectRouter;