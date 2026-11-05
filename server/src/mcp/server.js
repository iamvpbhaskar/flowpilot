
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { z } from "zod";

import {
  createWorkflow,
  listWorkflows,
  getWorkflow,
  updateWorkflow,
  setWorkflowStatus,
} from "../services/workflow.service.js";

const stepSchema = z.object({
  name: z.string(),
  approver_role: z.string(),
  sequence: z.number().int().positive(),
  min_amount: z.number().min(0).nullable().optional(),
  max_amount: z.number().min(0).nullable().optional(),
  conditions: z.record(z.unknown()).optional(),
});

function result(data) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(error) {
  return {
    content: [
      {
        type: "text",
        text: error.message || "An unexpected error occurred",
      },
    ],
    isError: true,
  };
}

export function createMcpServer(workspace) {
  const server = new McpServer({
    name: "flowpilot",
    version: "1.0.0",
  });

  // 1. Create workflow
  server.registerTool(
    "create_workflow",
    {
      title: "Create Approval Workflow",
      description:
        "Create and save a business approval workflow with approval steps.",
      inputSchema: {
        name: z.string().min(2),
        description: z.string().optional(),
        department: z.string().optional(),
        currency: z.string().default("INR"),
        settings: z.record(z.unknown()).optional(),
        approval_steps: z.array(stepSchema).min(1),
      },
    },
    async (input) => {
      try {
        const workflow = await createWorkflow(input, "mcp", workspace);
        return result({ success: true, workflow });
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // 2. List workflows
  server.registerTool(
    "list_workflows",
    {
      title: "List Approval Workflows",
      description:
        "List saved workflows. Optionally filter by status or department.",
      inputSchema: {
        status: z.enum(["draft", "active", "archived"]).optional(),
        department: z.string().optional(),
      },
    },
    async (filters) => {
      try {
        const workflows = await listWorkflows(filters, workspace);
        return result({ success: true, workflows });
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // 3. Get workflow
  server.registerTool(
    "get_workflow",
    {
      title: "Get Approval Workflow",
      description: "Retrieve a saved workflow and all its approval steps.",
      inputSchema: {
        workflow_id: z.string().uuid(),
      },
    },
    async ({ workflow_id }) => {
      try {
        const workflow = await getWorkflow(workflow_id, workspace);
        return result({ success: true, workflow });
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // 4. Update workflow
  server.registerTool(
    "update_workflow",
    {
      title: "Update Approval Workflow",
      description:
        "Update an existing workflow's details or replace its approval steps.",
      inputSchema: {
        workflow_id: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        department: z.string().optional(),
        currency: z.string().optional(),
        settings: z.record(z.unknown()).optional(),
        approval_steps: z.array(stepSchema).min(1).optional(),
      },
    },
    async ({ workflow_id, ...changes }) => {
      try {
        const workflow = await updateWorkflow(
          workflow_id,
          changes,
          "mcp",
          workspace
        );
        return result({ success: true, workflow });
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  // 5. Activate or archive workflow
  server.registerTool(
    "set_workflow_status",
    {
      title: "Change Workflow Status",
      description: "Activate, archive or return a workflow to draft.",
      inputSchema: {
        workflow_id: z.string().uuid(),
        status: z.enum(["draft", "active", "archived"]),
      },
    },
    async ({ workflow_id, status }) => {
      try {
        const workflow = await setWorkflowStatus(
          workflow_id,
          status,
          "mcp",
          workspace
        );
        return result({ success: true, workflow });
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  return server;
}
