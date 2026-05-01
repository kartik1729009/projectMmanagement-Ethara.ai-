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
exports.auth = auth;
exports.generateToken = generateToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const response_js_1 = require("../utils/response.js");
const loggers = __importStar(require("../utils/loggers.js"));
const env_js_1 = require("../config/env.js");
const JWT_SECRET = env_js_1.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
}
const SECRET = JWT_SECRET;
function auth(req, res, next) {
    try {
        const authHeader = req.headers["authorization"];
        if (!authHeader) {
            loggers.apiLogger.warn("No Authorization header", {
                path: req.path,
            });
            return (0, response_js_1.sendResponse)(res, 401, {
                success: false,
                message: "Unauthorized: No token provided",
            });
        }
        const tokenParts = authHeader.split(" ");
        if (tokenParts.length !== 2 || tokenParts[0] !== "Bearer") {
            loggers.apiLogger.warn("Invalid Authorization format", {
                path: req.path,
            });
            return (0, response_js_1.sendResponse)(res, 401, {
                success: false,
                message: "Unauthorized: Invalid token format",
            });
        }
        const token = tokenParts[1];
        const decoded = jsonwebtoken_1.default.verify(token, SECRET);
        if (typeof decoded === "string") {
            return (0, response_js_1.sendResponse)(res, 401, {
                success: false,
                message: "Unauthorized: Invalid token",
            });
        }
        req.user = decoded;
        next();
    }
    catch (err) {
        loggers.apiLogger.warn("JWT verification failed", {
            path: req.path,
            error: err.message,
        });
        return (0, response_js_1.sendResponse)(res, 401, {
            success: false,
            message: "Unauthorized: Invalid or expired token",
            error: err,
        });
    }
}
function generateToken(payload, expiresIn = "1h") {
    const options = { expiresIn: expiresIn };
    return jsonwebtoken_1.default.sign(payload, SECRET, options);
}
