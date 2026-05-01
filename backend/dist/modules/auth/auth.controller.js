"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.signup = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_js_1 = require("../../config/db.js");
const env_js_1 = require("../../config/env.js");
const auth_schema_js_1 = require("./auth.schema.js");
const response_js_1 = require("../../utils/response.js");
const logger = __importStar(require("../../utils/loggers.js"));
const signup = async (req, res) => {
    try {
        const result = auth_schema_js_1.signupSchema.safeParse(req.body);
        if (!result.success) {
            logger.apiLogger.warn("Signup failed: invalid input", {
                body: req.body
            });
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { name, email, password } = result.data;
        const existingUser = await db_js_1.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            logger.apiLogger.warn("Signup failed: user already exists", {
                email
            });
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "User already exists",
            });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const user = await db_js_1.prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, env_js_1.env.JWT_SECRET, { expiresIn: "1h" });
        logger.apiLogger.info("Signup successful");
        return (0, response_js_1.sendResponse)(res, 201, {
            success: true,
            message: "Signup successful",
            data: { user, token },
        });
    }
    catch (err) {
        logger.apiLogger.error("Signup route failed", {
            error: err,
            body: req.body
        });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.signup = signup;
const login = async (req, res) => {
    try {
        const result = auth_schema_js_1.loginSchema.safeParse(req.body);
        if (!result.success) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid input",
            });
        }
        const { email, password } = result.data;
        const user = await db_js_1.prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid credentials",
            });
        }
        const isMatch = await bcrypt_1.default.compare(password, user.password);
        if (!isMatch) {
            return (0, response_js_1.sendResponse)(res, 400, {
                success: false,
                message: "Invalid credentials",
            });
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id }, env_js_1.env.JWT_SECRET, { expiresIn: "1h" });
        logger.apiLogger.info("login route: successfull");
        return (0, response_js_1.sendResponse)(res, 200, {
            success: true,
            message: "Login successful",
            data: { user, token },
        });
    }
    catch (err) {
        logger.apiLogger.error("login route failed", {
            error: err,
            body: req.body
        });
        return (0, response_js_1.sendResponse)(res, 500, {
            success: false,
            message: "Something went wrong",
            error: err,
        });
    }
};
exports.login = login;
