import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

import { authenticateMcpRequest } from "../src/middleware/auth.js";

const originalEnvironment = {
  MCP_API_KEY: process.env.MCP_API_KEY,
  JWT_SECRET: process.env.JWT_SECRET,
  WORKSPACE_SLUG: process.env.WORKSPACE_SLUG,
};

const apiKey = "test-mcp-api-key";
const jwtSecret = "test-jwt-secret";
const workspace = "test-workspace";

before(() => {
  process.env.MCP_API_KEY = apiKey;
  process.env.JWT_SECRET = jwtSecret;
  process.env.WORKSPACE_SLUG = workspace;
});

after(() => {
  for (const [name, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

function runMiddleware(headers = {}) {
  const req = { headers };
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  authenticateMcpRequest(req, res, () => {
    nextCalled = true;
  });

  return { req, statusCode, responseBody, nextCalled };
}

test("accepts x-mcp-api-key and binds the configured workspace", () => {
  const result = runMiddleware({ "x-mcp-api-key": apiKey });

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.user.workspace, workspace);
  assert.equal(result.req.user.role, "admin");
});

test("accepts Authorization Bearer MCP_API_KEY and binds the configured workspace", () => {
  const result = runMiddleware({ authorization: `Bearer ${apiKey}` });

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.user.workspace, workspace);
  assert.equal(result.req.user.role, "admin");
});

test("rejects invalid, malformed, and missing API credentials", () => {
  const invalidHeaders = [
    { "x-mcp-api-key": "wrong-key" },
    { authorization: "Bearer wrong-key" },
    { authorization: `Bearer ${apiKey} extra` },
    { authorization: `Basic ${apiKey}` },
    { authorization: "Bearer " },
    {},
  ];

  for (const headers of invalidHeaders) {
    const result = runMiddleware(headers);
    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 401);
  }
});

test("continues to accept a valid JWT bearer token", () => {
  const token = jwt.sign(
    { email: "admin@example.test", role: "admin", workspace },
    jwtSecret,
    {
      algorithm: "HS256",
      audience: "flowpilot-dashboard",
      expiresIn: "2m",
      issuer: "flowpilot",
    },
  );
  const result = runMiddleware({ authorization: `Bearer ${token}` });

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.user.workspace, workspace);
  assert.equal(result.req.user.email, "admin@example.test");
});
