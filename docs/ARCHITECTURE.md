# FlowPilot — Architecture & Implementation Notes

## 1. System overview

FlowPilot is an MCP-enabled workflow-definition management application. A user interacts with Claude using natural language. Claude calls FlowPilot's MCP endpoint, while the FlowPilot backend performs application operations and persists workflow data. A separate React dashboard lets a human inspect and edit the same records.

### Components
- **Claude:** User-facing reasoning and natural-language interface, running under the user's own Claude account.
- **MCP endpoint:** Hosted at `https://flowpilot-api-rf0e.onrender.com/mcp`; exposes workflow tools using the MCP JavaScript SDK.
- **REST API:** Serves the web dashboard. REST and MCP operations share backend services.
- **Backend:** Node.js + Express, deployed on Render.
- **Frontend:** React + Vite, deployed on Vercel.
- **Database:** Supabase Postgres.
- **Workspace scope:** The demo uses a configured workspace slug. Backend operations scope records to that workspace.

## 2. Architecture and data flow

```mermaid
flowchart TB
  U[User] <--> CL[Claude client]
  CL <-->|MCP / HTTP + Bearer key| MCP[Express MCP endpoint]
  U <--> UI[React + Vite dashboard]
  UI <-->|REST + dashboard auth| API[Express API]
  MCP --> S[Shared application services]
  API --> S
  S <-->|Workspace-scoped queries| DB[(Supabase Postgres)]
```

### Claude-to-database flow
1. User describes a workflow request in Claude.
2. Claude selects an available FlowPilot MCP tool.
3. The MCP request reaches the hosted Express backend and is authenticated using the configured MCP API key.
4. The MCP handler calls shared application services.
5. The service validates and performs the requested operation against Supabase Postgres, scoped to the configured workspace.
6. The tool returns structured results to Claude, which presents the outcome to the user.

### Dashboard-to-database flow
1. A user signs in to the FlowPilot web application.
2. The React dashboard calls the backend REST API.
3. The backend authenticates the dashboard request and invokes the same application services.
4. The dashboard displays saved workflows and allows supported edits/status changes.
5. Updated data is persisted and can be checked again after refresh.

## 3. MCP tool surface

| Tool | Operation |
|---|---|
| `create_workflow` | Create a workflow definition |
| `list_workflows` | List workspace workflows |
| `get_workflow` | Retrieve a workflow |
| `update_workflow` | Update workflow configuration and steps |
| `set_workflow_status` | Change workflow status |

The application currently manages workflow definitions. It does not execute live approval requests, dispatch approvals to employees, or collect approval decisions.

## 4. Responsibility boundary: Claude vs FlowPilot

| Claude / user's AI client | FlowPilot |
|---|---|
| Natural-language understanding | Application API and MCP server |
| Reasoning about requested configuration | Input validation and business operations |
| Tool selection and conversational response | Persistence, workspace scoping, workflow state |
| Uses the customer's Claude plan | Dashboard for human review and editing |

There are no AI inference calls inside FlowPilot and no Anthropic/OpenAI model-provider key is required by the application. The customer pays for and uses their own Claude access.

## 5. Security and assumptions

- MCP requests use a dedicated API key, accepted as a Bearer token (and the backend also supports the configured API-key header).
- Dashboard authentication is separate from MCP authentication.
- Supabase service-role access is server-side only; it must never be exposed in the browser or repository.
- Backend queries are scoped by the configured workspace.
- MCP sessions bind to the initialized workspace identity.
- Demo credentials and the MCP key must be delivered separately and securely; never store them in this document.
- The current setup assumes a single configured demo workspace and a single backend instance.

## 6. Hosting and operational limitations

- Frontend: Vercel.
- Backend: Render free tier.
- Database: Supabase Postgres.
- The Render free instance may sleep after inactivity or restart.
- MCP session state is currently held in process memory. A backend restart can therefore invalidate an existing session, causing Claude to report an invalid or missing MCP session.
- During the assessment, the recovery path is to refresh the connector's tool list in Claude; if needed, disconnect and reconnect the connector to establish a fresh session.
- A health check can help wake a sleeping service but cannot prevent process restarts or preserve in-memory sessions.
- This prototype is not configured for horizontal scaling or shared session state across multiple instances.

## 7. What is implemented vs. proposed

### Implemented in the assessment prototype
- MCP tools for creating, listing, retrieving, updating, and changing workflow status.
- REST-backed dashboard for viewing and editing workflow definitions.
- Supabase persistence.
- Workflow status and activity/version visibility in the dashboard.
- Workspace-scoped backend operations.

### Not implemented / not claimed
- Live approval-request execution.
- Employee/manager assignment and notifications.
- Approval decisions and escalation.
- Accounting, HR, procurement, or payment-system integrations.
- Multi-tenant self-serve onboarding and fine-grained per-user authorization.

### Production next steps
1. Use always-on hosting with health monitoring and deployment safeguards.
2. Improve MCP session lifecycle handling and graceful reinitialization; use shared session storage if multiple backend instances are introduced.
3. Add organization and user identity, role-based access, and auditable authorization.
4. Build approval request instances, routing, decisions, notifications, and escalation.
5. Add customer-requested integrations and operational reporting.

## 8. Local configuration

Backend environment variable names:
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `WORKSPACE_SLUG`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`, `MCP_API_KEY`, `CLIENT_URL`.

Frontend:
`VITE_API_URL`.

Keep all values in local/deployment secret stores. Never commit secret values or `.env` files.
