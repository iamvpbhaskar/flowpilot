import "./config/env.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import mcpRoutes from "./mcp/mcp.routes.js";
import workflowRoutes from "./routes/workflow.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { authenticateToken } from "./middleware/auth.js";


const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FlowPilot API is running",
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "FlowPilot",
    status: "healthy",
  });
});

// Public login and authentication routes
app.use("/api/auth", authRoutes);

// Protected workflow API
app.use("/api/workflows", authenticateToken, workflowRoutes);

// MCP will receive its own authentication in the next step
app.use("/mcp", mcpRoutes);

app.listen(PORT, () => {
  console.log(`FlowPilot server running at http://localhost:${PORT}`);
});