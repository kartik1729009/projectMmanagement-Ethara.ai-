"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_js_1 = __importDefault(require("../modules/auth/auth.routes.js"));
const project_routes_js_1 = __importDefault(require("../modules/project/project.routes.js"));
const task_routes_js_1 = __importDefault(require("../modules/task/task.routes.js"));
const router = (0, express_1.Router)();
router.use("/auth", auth_routes_js_1.default);
router.use("/projects", project_routes_js_1.default);
router.use("/tasks", task_routes_js_1.default);
exports.default = router;
