
import express from "express";
import { randomUUID } from "node:crypto";

import { StreamableHTTPServerTransport } from
  "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { isInitializeRequest } from
  "@modelcontextprotocol/sdk/types.js";

import { createMcpServer } from "./server.js";
import { authenticateMcpRequest } from "../middleware/auth.js";

const router = express.Router();

const transports = new Map();

router.all("/", authenticateMcpRequest, async (req, res) => {
  try {
    const sessionId = req.headers["mcp-session-id"];
    const session = sessionId ? transports.get(sessionId) : undefined;

    if (session && session.workspace !== req.user.workspace) {
      return res.status(403).json({
        jsonrpc: "2.0",
        error: { code: -32001, message: "MCP session is not authorized" },
        id: null,
      });
    }

    let transport = session?.transport;

    if (!transport && isInitializeRequest(req.body)) {
      const workspace = req.user.workspace;
      let newTransport;

      newTransport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),

        onsessioninitialized: (id) => {
          transports.set(id, {
            transport: newTransport,
            workspace,
          });
        },
      });

      newTransport.onclose = () => {
        if (newTransport.sessionId) {
          transports.delete(newTransport.sessionId);
        }
      };

      const server = createMcpServer(workspace);
      await server.connect(newTransport);

      transport = newTransport;
    }

    if (!transport) {
      return res.status(400).json({
        jsonrpc: "2.0",
        error: {
          code: -32000,
          message: "Invalid or missing MCP session",
        },
        id: null,
      });
    }

    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: "MCP server error",
      });
    }
  }
});

export default router;
