import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";

const serverDirectory = fileURLToPath(new URL("..", import.meta.url));

async function getAvailablePort() {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  const { port } = probe.address();
  await new Promise((resolve, reject) => {
    probe.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
}

async function readJsonRpcResponse(response) {
  const text = await response.text();
  const dataLine = text.split(/\r?\n/).find((line) => line.startsWith("data:"));

  if (dataLine) return JSON.parse(dataLine.slice(5).trim());
  if (text) return JSON.parse(text);
  return null;
}

async function sendMcpRequest(baseUrl, message, headers = {}, sessionId) {
  const requestHeaders = {
    accept: "application/json, text/event-stream",
    "content-type": "application/json",
    ...headers,
  };
  if (sessionId) requestHeaders["mcp-session-id"] = sessionId;

  const response = await fetch(`${baseUrl}/mcp`, {
    method: "POST",
    headers: requestHeaders,
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(10000),
  });

  return { response, payload: await readJsonRpcResponse(response) };
}

async function initialize(baseUrl, headers) {
  const { response, payload } = await sendMcpRequest(
    baseUrl,
    {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "flowpilot-auth-regression", version: "1.0.0" },
      },
    },
    headers,
  );
  const sessionId = response.headers.get("mcp-session-id");
  assert.equal(response.status, 200);
  assert.ok(payload?.result);
  assert.ok(sessionId);

  const notification = await sendMcpRequest(
    baseUrl,
    { jsonrpc: "2.0", method: "notifications/initialized" },
    headers,
    sessionId,
  );
  assert.ok(notification.response.ok);

  const tools = await sendMcpRequest(
    baseUrl,
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
    headers,
    sessionId,
  );
  assert.equal(tools.response.status, 200);
  assert.ok(tools.payload?.result?.tools?.some((tool) => tool.name === "list_workflows"));

  return sessionId;
}

test("MCP Streamable HTTP accepts both API-key methods and preserves session binding", async (t) => {
  const port = await getAvailablePort();
  const apiKey = randomBytes(32).toString("hex");
  const jwtSecret = randomBytes(32).toString("hex");
  const workspace = "mcp-auth-test-workspace";
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ["src/index.js"], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      PORT: String(port),
      MCP_API_KEY: apiKey,
      JWT_SECRET: jwtSecret,
      WORKSPACE_SLUG: workspace,
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "test-only-service-role-placeholder",
      ADMIN_EMAIL: "test@example.test",
      ADMIN_PASSWORD: "test-only-password",
      CLIENT_URL: "http://localhost:5173",
    },
    stdio: "ignore",
  });

  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await new Promise((resolve) => child.once("exit", resolve));
    }
  });

  let ready = false;
  for (let attempt = 0; attempt < 50 && !ready; attempt += 1) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(500) });
      ready = response.ok;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  assert.ok(ready, "isolated test server did not start");

  const missing = await sendMcpRequest(baseUrl, {
    jsonrpc: "2.0",
    id: 0,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "unauthenticated-test", version: "1.0.0" },
    },
  });
  assert.equal(missing.response.status, 401);

  const headerSession = await initialize(baseUrl, { "x-mcp-api-key": apiKey });
  const bearerSession = await initialize(baseUrl, { authorization: `Bearer ${apiKey}` });

  const invalid = await sendMcpRequest(
    baseUrl,
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/list",
      params: {},
    },
    { authorization: "Bearer wrong-test-key" },
    headerSession,
  );
  assert.equal(invalid.response.status, 401);

  const foreignWorkspaceToken = jwt.sign(
    { email: "test@example.test", role: "admin", workspace: "another-test-workspace" },
    jwtSecret,
    {
      algorithm: "HS256",
      audience: "flowpilot-dashboard",
      expiresIn: "2m",
      issuer: "flowpilot",
    },
  );
  const crossWorkspace = await sendMcpRequest(
    baseUrl,
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/list",
      params: {},
    },
    { authorization: `Bearer ${foreignWorkspaceToken}` },
    bearerSession,
  );
  assert.equal(crossWorkspace.response.status, 403);
});
