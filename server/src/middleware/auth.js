import jwt from "jsonwebtoken";
import { createHash, timingSafeEqual } from "node:crypto";

const JWT_ISSUER = "flowpilot";
const JWT_AUDIENCE = "flowpilot-dashboard";

function hash(value) {
  return createHash("sha256").update(value).digest();
}

function hasMatchingApiKey(value, expectedValue) {
  if (typeof value !== "string" || !expectedValue) return false;

  return timingSafeEqual(hash(value), hash(expectedValue));
}

function authenticateApiKey(req, res, next, value, expectedValue) {
  if (!hasMatchingApiKey(value, expectedValue)) return false;

  const workspace = process.env.WORKSPACE_SLUG;

  if (!workspace?.trim()) {
    console.error("WORKSPACE_SLUG is not configured for MCP API-key authentication");
    res.status(500).json({
      success: false,
      error: "Authentication is not configured",
    });
    return true;
  }

  req.user = {
    email: "mcp-api-key",
    role: "admin",
    workspace,
  };
  next();
  return true;
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  const token = authHeader.split(" ")[1];
  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
      success: false,
      error: "Authentication is not configured",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (
      typeof decoded.email !== "string" ||
      typeof decoded.workspace !== "string" ||
      !decoded.workspace.trim() ||
      decoded.role !== "admin"
    ) {
      throw new Error("Invalid token claims");
    }

    req.user = {
      email: decoded.email,
      role: decoded.role,
      workspace: decoded.workspace,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired authentication token",
    });
  }
}

export function authenticateMcpRequest(req, res, next) {
  const configuredApiKey = process.env.MCP_API_KEY;

  if (
    authenticateApiKey(
      req,
      res,
      next,
      req.headers["x-mcp-api-key"],
      configuredApiKey,
    )
  ) {
    return;
  }

  const authorization = req.headers.authorization;
  const bearerMatch =
    typeof authorization === "string"
      ? /^Bearer\s+([^\s]+)$/i.exec(authorization)
      : null;

  if (
    bearerMatch &&
    authenticateApiKey(req, res, next, bearerMatch[1], configuredApiKey)
  ) {
    return;
  }

  return authenticateToken(req, res, next);
}
