# FlowPilot
### Let AI understand the work. Let software manage it.

FlowPilot is an MCP-powered approval workflow workspace. It lets a user describe an approval workflow in Claude, create and manage that workflow in FlowPilot, and then review or edit the saved configuration in a human-friendly dashboard.

> **Product principle:** Bring your own Claude. Keep business workflow data and editing in a dedicated application. FlowPilot does not run AI inference.

<p align="center">
  <a href="https://flowpilot-beta-seven.vercel.app"><strong>Open the live app →</strong></a>
  &nbsp; · &nbsp;
  <a href="https://flowpilot-api-rf0e.onrender.com/health">API health</a>
  &nbsp; · &nbsp;
  <a href="https://flowpilot-api-rf0e.onrender.com/mcp">MCP endpoint</a>
</p>

---

## The idea

Business teams often define repeatable approval processes across expenses, travel, purchases, and vendor onboarding. Those rules can be scattered across conversations, documents, and informal handoffs.

FlowPilot explores a simple model:

- **Claude** is the natural-language interface. The user explains what they need and Claude calls FlowPilot's MCP tools.
- **FlowPilot** is the system of record for workflow definitions. It validates, stores, versions, and exposes those definitions.
- **A human operator** can open the dashboard, inspect a workflow, edit its details or approval steps, and manage its status.

FlowPilot is a workflow-definition and management prototype. It does **not** currently claim to execute real-world approval routing, collect employee approvals, or integrate with finance/HR systems.

## Live product

| Component | Link |
|---|---|
| Web application | https://flowpilot-beta-seven.vercel.app |
| Backend health | https://flowpilot-api-rf0e.onrender.com/health |
| MCP endpoint | https://flowpilot-api-rf0e.onrender.com/mcp |

The web application provides a dashboard for viewing and managing saved workflows. The MCP endpoint allows a connected Claude client to interact with the same backend services.

## Connect FlowPilot to Claude

1. Open Claude and go to **Settings → Connectors**.
2. Add a custom connector using the MCP endpoint above.
3. Configure the required Bearer-token authentication using the demo MCP key supplied separately by the project owner.
4. Connect the FlowPilot connector and allow its tools.
5. Start a conversation and ask Claude to create, list, retrieve, update, or change the status of a workflow.

**Never put secrets in this README or a public repository.** The MCP key should be shared separately through an appropriate secure channel. Do not use Supabase service-role credentials, JWT secrets, or other backend secrets as the MCP key.

### Available MCP tools

| Tool | Purpose |
|---|---|
| `create_workflow` | Create and persist a workflow definition |
| `list_workflows` | List workflows in the configured workspace |
| `get_workflow` | Retrieve a workflow by identifier |
| `update_workflow` | Update workflow details and approval steps |
| `set_workflow_status` | Change a workflow's status |

Claude performs the reasoning and chooses when to call a tool. The backend performs the requested application operation and returns structured data.

## What the prototype demonstrates

- Create workflow definitions from a Claude conversation.
- List and retrieve saved workflow definitions through MCP.
- Edit workflow details and approval steps in the dashboard.
- Persist changes and verify them after a page refresh.
- Manage workflow status and inspect available activity/version information.
- Use a responsive web dashboard to review saved configuration.

The demo workspace contains examples such as employee expense, travel request, marketing expense, vendor onboarding, and IT equipment purchase workflows.

## Architecture at a glance

```mermaid
flowchart LR
  U[User] <--> C[Claude]
  C <-->|MCP over HTTP| M[FlowPilot MCP endpoint]
  M --> S[Shared backend services]
  W[Web dashboard] <-->|REST API| S
  S <--> DB[(Supabase Postgres)]
```

- **Frontend:** React + Vite, deployed on Vercel.
- **Backend:** Node.js + Express, deployed on Render.
- **MCP:** Official MCP JavaScript SDK; MCP and REST operations use shared backend services.
- **Persistence:** Supabase Postgres.
- **Authentication:** Dashboard authentication and a dedicated MCP API key for connector requests.

### Responsibility boundary

| Claude (customer's own account) | FlowPilot application |
|---|---|
| Understands natural-language requests | Exposes MCP and REST interfaces |
| Reasons about the requested workflow | Validates and performs application operations |
| Decides which tool to call | Persists workflow definitions |
| Presents results conversationally | Provides dashboard editing and review |

FlowPilot does not store an Anthropic API key and does not make model-inference calls. The customer uses their own Claude account and plan.

## Demo connectivity note

This assessment prototype is hosted on Render's free tier. After extended inactivity, the service may sleep or restart. The current MCP session state is held in process memory, so a restart can invalidate an existing session.

If Claude reports an invalid or missing MCP session:
1. Open **Settings → Connectors** in Claude.
2. Select FlowPilot and refresh the available tools.
3. If the issue remains, disconnect and reconnect the FlowPilot connector, then start a fresh conversation.

This is a deployment/session-lifecycle limitation of the assessment setup, not a workflow-data reset. For a production deployment, the next step would be always-on hosting plus more resilient session lifecycle management and shared session storage where required.

## Current scope and next steps

**Current prototype**
- Workflow definition CRUD through MCP and REST.
- Dashboard review and editing.
- Persistent workflow storage and version/activity visibility.
- Single configured demo workspace.

**Not yet implemented**
- Actual approval execution and employee notifications.
- Identity/role-aware approval authorization for individual employees.
- Integrations with accounting, HR, procurement, or payment systems.
- Production-grade multi-instance MCP session coordination.

**Potential production roadmap**
1. Move to always-on managed infrastructure and improve session recovery.
2. Add organization onboarding, user roles, and audit controls.
3. Implement request instances, approver assignment, decisions, and notifications.
4. Add integrations and operational analytics based on customer needs.

## Business model hypothesis

FlowPilot is designed as a lightweight B2B SaaS workspace. An initial pricing hypothesis for validation is **₹999/month (Starter)** and **₹2,499/month (Growth)** per workspace. These are proposed test prices, not validated market rates or existing revenue. The customer brings their own Claude plan; FlowPilot's operating costs are primarily hosting, database, monitoring, and support.

Customer acquisition would initially focus on founder-led outreach to small and growing businesses, workflow demonstrations, and partnerships with implementation consultants. Pricing, willingness to pay, and acquisition economics require customer validation.

## Running locally

The project is organized into separate `client` and `server` applications.

1. Install dependencies in each application with `npm install`.
2. Configure the backend environment variables described below.
3. Start the backend and frontend using their respective package scripts.

Backend environment variables (names only; values must remain private):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `WORKSPACE_SLUG`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `MCP_API_KEY`
- `CLIENT_URL`

Frontend environment variable:
- `VITE_API_URL`

Do not commit `.env` files, credentials, tokens, or production secrets.

## Project status

FlowPilot is an assessment-stage product prototype. The live links and capabilities above describe the demonstrated implementation; proposed pricing, roadmap items, and production improvements are clearly identified as hypotheses or future work.
