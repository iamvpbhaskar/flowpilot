import { Router } from "express";
import jwt from "jsonwebtoken";
import { createHash, timingSafeEqual } from "node:crypto";
import { authenticateToken } from "../middleware/auth.js";

const JWT_ISSUER = "flowpilot";
const JWT_AUDIENCE = "flowpilot-dashboard";

const router = Router();

function hash(value) {
  return createHash("sha256").update(value).digest();
}

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;
  const workspace = process.env.WORKSPACE_SLUG;

  if (!adminEmail || !adminPassword || !jwtSecret || !workspace?.trim()) {
    return res.status(500).json({
      success: false,
      error: "Authentication is not configured",
    });
  }

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      error: "Email and password are required",
    });
  }

  const emailMatches = timingSafeEqual(
    hash(email.trim().toLowerCase()),
    hash(adminEmail.trim().toLowerCase())
  );

  const passwordMatches = timingSafeEqual(
    hash(password),
    hash(adminPassword)
  );

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({
      success: false,
      error: "Invalid email or password",
    });
  }

  const token = jwt.sign(
    {
      email: adminEmail,
      role: "admin",
      workspace,
    },
    jwtSecret,
    {
      algorithm: "HS256",
      audience: JWT_AUDIENCE,
      expiresIn: "4h",
      issuer: JWT_ISSUER,
    }
  );

  res.json({
    success: true,
    token,
    user: {
      email: adminEmail,
      role: "admin",
      workspace,
    },
  });
});

router.get("/me", authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
