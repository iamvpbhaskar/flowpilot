
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { apiRequest } from "./auth.js";
import Settings from "./pages/Settings.jsx";
import Support from "./pages/Support.jsx";

import {
  PanelLeftClose,
  PanelLeftOpen,
  Activity,
  Archive,
  ArrowDownUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileCheck2,
  Filter,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Workflow,
  X,
} from "lucide-react";
import "./App.css";

const statusLabels = {
  active: "Active",
  draft: "Draft",
  archived: "Archived",
};

const dashboardRoutes = {
  "/": { label: "Overview", status: "all" },
  "/workflows": { label: "Workflows", status: "all" },
  "/active-workflows": { label: "Active workflows", status: "active" },
  "/archived": { label: "Archived", status: "archived" },
  "/settings": { label: "Settings", status: "all" },
  "/support": { label: "Help & Support", status: "all" },
};

function formatDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status || "draft"}`}>
      <span className="status-dot" />
      {statusLabels[status] || "Draft"}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, detail, loading }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={17} strokeWidth={1.8} />
      </div>
      <div className="stat-value">
        {loading ? <span className="skeleton-block skeleton-stat-value" /> : value}
      </div>
      <div className="stat-detail">
        {loading ? <span className="skeleton-block skeleton-stat-detail" /> : detail}
      </div>
    </div>
  );
}

function WorkflowTable({ workflows, onSelect, selectedId }) {
  if (!workflows.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon"><Workflow size={23} /></div>
        <h3>No workflows found</h3>
        <p>Try changing your search or status filter.</p>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="workflow-table">
        <thead>
          <tr>
            <th>Workflow</th>
            <th>Department</th>
            <th>Approval steps</th>
            <th>Status</th>
            <th>Last updated</th>
            <th aria-label="Open workflow" />
          </tr>
        </thead>
        <tbody>
          {workflows.map((workflow) => (
            <tr
              key={workflow.id}
              className={selectedId === workflow.id ? "selected-row" : ""}
              onClick={() => onSelect(workflow.id)}
            >
              <td>
                <div className="workflow-name-cell">
                  <div className="workflow-row-icon">
                    <FileCheck2 size={17} />
                  </div>
                  <div>
                    <div className="workflow-name">{workflow.name}</div>
                    <div className="workflow-description">
                      {workflow.description || "No description provided"}
                    </div>
                  </div>
                </div>
              </td>
              <td className="department-cell">
                {workflow.department || "General"}
              </td>
              <td>
                <span className="step-count">
                  {workflow.approval_step_count ??
                    workflow.approval_steps?.length ??
                    0}
                  <span> steps</span>
                </span>
              </td>
              <td><StatusBadge status={workflow.status} /></td>
              <td className="date-cell">{formatDate(workflow.updated_at)}</td>
              <td><ChevronRight size={16} className="row-chevron" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WorkflowTableSkeleton() {
  return (
    <div className="table-scroll">
      <table className="workflow-table workflow-table-skeleton" aria-label="Loading workflows">
        <thead>
          <tr>
            <th>Workflow</th>
            <th>Department</th>
            <th>Approval steps</th>
            <th>Status</th>
            <th>Last updated</th>
            <th aria-label="Open workflow" />
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3].map((row) => (
            <tr key={row}>
              <td>
                <div className="workflow-name-cell">
                  <span className="skeleton-block workflow-skeleton-icon" />
                  <div className="workflow-skeleton-copy">
                    <span className="skeleton-block workflow-skeleton-name" />
                    <span className="skeleton-block workflow-skeleton-description" />
                  </div>
                </div>
              </td>
              <td><span className="skeleton-block workflow-skeleton-department" /></td>
              <td><span className="skeleton-block workflow-skeleton-steps" /></td>
              <td><span className="skeleton-block workflow-skeleton-status" /></td>
              <td><span className="skeleton-block workflow-skeleton-date" /></td>
              <td><span className="skeleton-block workflow-skeleton-chevron" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


function WorkflowPanel({
  workflow,
  events = [],
  eventsLoading,
  eventsError,
  onClose,
  onEdit,
  onStatusChange,
  busy,
}) {
  const [closing, setClosing] = useState(false);

  function requestClose() {
    setClosing(true);
  }

  function finishClose(event) {
    if (closing && event.target === event.currentTarget) onClose();
  }

  if (!workflow) {
    return (
      <div
        className={`drawer-backdrop ${closing ? "is-closing" : ""}`}
        onMouseDown={requestClose}
        onAnimationEnd={finishClose}
      >
        <aside
          className={`workflow-drawer ${closing ? "is-closing" : ""}`}
          aria-label="Loading workflow details"
          aria-busy="true"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="drawer-header">
            <div className="drawer-skeleton-heading">
              <span className="skeleton-block drawer-skeleton-eyebrow" />
              <span className="skeleton-block drawer-skeleton-title" />
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={requestClose}
              aria-label="Close workflow details"
            >
              <X size={19} />
            </button>
          </div>
          <div className="drawer-content drawer-skeleton-content">
            <span className="skeleton-block drawer-skeleton-status" />
            <span className="skeleton-block drawer-skeleton-description" />
            <div className="drawer-skeleton-grid">
              {[0, 1, 2, 3].map((item) => (
                <span className="skeleton-block" key={item} />
              ))}
            </div>
            <span className="skeleton-block drawer-skeleton-section" />
            {[0, 1, 2].map((item) => (
              <span className="skeleton-block drawer-skeleton-step" key={item} />
            ))}
          </div>
        </aside>
      </div>
    );
  }

  const steps = [...(workflow.approval_steps || [])].sort(
    (a, b) => a.sequence - b.sequence
  );

  function getEventTitle(event) {
    if (event.action === "created") return "Workflow created";
    if (event.action === "status_changed") {
      const status = event.changes?.status;
      return status === "active"
        ? "Workflow activated"
        : status === "archived"
        ? "Workflow archived"
        : "Workflow returned to draft";
    }
    return "Workflow updated";
  }

  function getEventDescription(event) {
    if (event.action === "created") {
      return event.changes?.name
        ? `Created “${event.changes.name}”.`
        : "A new approval workflow was created.";
    }

    if (event.action === "status_changed") {
      return `Status changed to ${event.changes?.status || "updated"}.`;
    }

    const changeLabels = {
      name: "name",
      description: "description",
      department: "department",
      currency: "currency",
      settings: "approval settings",
      approval_steps: "approval sequence",
    };

    const changedFields = Object.keys(event.changes || {})
      .map((field) => changeLabels[field])
      .filter(Boolean);

    if (changedFields.length) {
      return `Updated ${changedFields.join(", ")}.`;
    }

    return "Workflow information was updated.";
  }

  function formatEventDate(date) {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return (
    <div
      className={`drawer-backdrop ${closing ? "is-closing" : ""}`}
      onMouseDown={requestClose}
      onAnimationEnd={finishClose}
    >
      <aside
        className={`workflow-drawer ${closing ? "is-closing" : ""}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <span className="eyebrow">WORKFLOW DETAILS</span>
            <h2>{workflow.name}</h2>
          </div>

          <button
            className="icon-button"
            onClick={requestClose}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="drawer-content">
          <div className="drawer-status-line">
            <StatusBadge status={workflow.status} />
            <span className="version-label">
              Version {workflow.version}
            </span>
          </div>

          <p className="drawer-description">
            {workflow.description || "No description provided."}
          </p>

          <div className="detail-grid">
            <div>
              <span>Department</span>
              <strong>{workflow.department || "General"}</strong>
            </div>
            <div>
              <span>Currency</span>
              <strong>{workflow.currency || "INR"}</strong>
            </div>
            <div>
              <span>Created</span>
              <strong>{formatDate(workflow.created_at)}</strong>
            </div>
            <div>
              <span>Last updated</span>
              <strong>{formatDate(workflow.updated_at)}</strong>
            </div>
          </div>

          <div className="section-heading">
            <div>
              <h3>Approval sequence</h3>
              <p>{steps.length} configured approval steps</p>
            </div>
          </div>

          {steps.length ? (
            <div className="approval-timeline">
              {steps.map((step, index) => (
                <div className="approval-step" key={step.id || index}>
                  <div className="timeline-marker">{index + 1}</div>

                  <div className="approval-step-content">
                    <strong>{step.name}</strong>
                    <span>{step.approver_role}</span>

                    {(step.min_amount != null ||
                      step.max_amount != null) && (
                      <small>
                        {step.min_amount != null
                          ? `${workflow.currency || "INR"} ${Number(
                              step.min_amount
                            ).toLocaleString("en-IN")}`
                          : "No minimum"}
                        {" — "}
                        {step.max_amount != null
                          ? `${workflow.currency || "INR"} ${Number(
                              step.max_amount
                            ).toLocaleString("en-IN")}`
                          : "No maximum"}
                      </small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-note">
              No approval steps configured.
            </p>
          )}

          <div className="detail-section">
            <h3>Workflow settings</h3>

            <div className="setting-row">
              <span>Prevent self approval</span>
              <strong>
                {workflow.settings?.prevent_self_approval
                  ? "Enabled"
                  : "Disabled"}
              </strong>
            </div>
          </div>

          {/* Activity History */}
          <div className="detail-section activity-section">
            <div className="activity-heading">
              <div>
                <h3>Activity history</h3>
                <p>Recent changes to this workflow</p>
              </div>

              <span className="activity-count">
                {events.length}
              </span>
            </div>

            {eventsLoading ? (
              <div className="activity-skeleton-list" aria-label="Loading activity history">
                {[0, 1, 2].map((item) => (
                  <div className="activity-skeleton-row" key={item}>
                    <span className="skeleton-block activity-skeleton-marker" />
                    <div className="activity-skeleton-copy">
                      <span className="skeleton-block activity-skeleton-title" />
                      <span className="skeleton-block activity-skeleton-description" />
                    </div>
                  </div>
                ))}
              </div>
            ) : eventsError ? (
              <p className="muted-note">{eventsError}</p>
            ) : events.length ? (
              <div className="activity-list">
                {events.map((event) => (
                  <div className="activity-item" key={event.id}>
                    <div className="activity-marker">
                      <Activity size={15} />
                    </div>

                    <div className="activity-item-content">
                      <div className="activity-item-top">
                        <strong>{getEventTitle(event)}</strong>

                        <span
                          className={`activity-source source-${event.source}`}
                        >
                          {event.source === "mcp" ? "Claude MCP" : "Web"}
                        </span>
                      </div>

                      <p>{getEventDescription(event)}</p>

                      <div className="activity-meta">
                        <span>
                          {event.previous_version == null
                            ? `Version ${event.new_version}`
                            : `Version ${event.previous_version} → ${event.new_version}`}
                        </span>

                        <span>{formatEventDate(event.created_at)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-note">
                No activity recorded yet.
              </p>
            )}
          </div>

          <div className="detail-section">
            <h3>Record information</h3>

            <div className="id-row">
              <span>Workflow ID</span>
              <code>{workflow.id}</code>
            </div>
          </div>
        </div>

        <div className="drawer-actions">
          <button
            className="button button-secondary"
            onClick={onEdit}
          >
            <Settings2 size={16} /> Edit details
          </button>

          {workflow.status !== "active" && (
            <button
              className="button button-primary"
              disabled={busy}
              onClick={() => onStatusChange("active")}
            >
              {busy ? (
                <LoaderCircle className="spin" size={16} />
              ) : (
                <Check size={16} />
              )}
              Activate
            </button>
          )}

          {workflow.status === "active" && (
            <button
              className="button button-secondary"
              disabled={busy}
              onClick={() => onStatusChange("draft")}
            >
              {busy ? <LoaderCircle className="spin" size={16} /> : <Clock3 size={16} />}
              Return to draft
            </button>
          )}

          {workflow.status !== "archived" && (
            <button
              className="icon-button archive-action"
              title="Archive workflow"
              disabled={busy}
              onClick={() => onStatusChange("archived")}
            >
              {busy ? <LoaderCircle className="spin" size={17} /> : <Archive size={17} />}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}



function EditModal({ workflow, onClose, onSave, saving }) {
  const [closing, setClosing] = useState(false);
  const [form, setForm] = useState({
    name: workflow.name || "",
    description: workflow.description || "",
    department: workflow.department || "",
    currency: workflow.currency || "INR",
  });

  const [approvalSteps, setApprovalSteps] = useState(() =>
    [...(workflow.approval_steps || [])]
      .sort((a, b) => a.sequence - b.sequence)
      .map((step) => ({
        name: step.name || "",
        approver_role: step.approver_role || "",
        min_amount: String(step.min_amount ?? 0),
        max_amount:
          step.max_amount == null ? "" : String(step.max_amount),
        conditions: step.conditions || {},
      }))
  );

  function requestClose() {
    setClosing(true);
  }

  function finishClose(event) {
    if (closing && event.target === event.currentTarget) onClose();
  }

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function updateStep(index, field, value) {
    setApprovalSteps((current) =>
      current.map((step, i) =>
        i === index ? { ...step, [field]: value } : step
      )
    );
  }

  function addStep() {
    setApprovalSteps((current) => [
      ...current,
      {
        name: "",
        approver_role: "",
        min_amount: "0",
        max_amount: "",
        conditions: {},
      },
    ]);
  }

  function removeStep(index) {
    if (approvalSteps.length <= 1) return;

    setApprovalSteps((current) =>
      current.filter((_, i) => i !== index)
    );
  }

  function moveStep(index, direction) {
    setApprovalSteps((current) => {
      const next = [...current];
      const target = index + direction;

      if (target < 0 || target >= next.length) return current;

      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  }

  async function submit(event) {
    event.preventDefault();

    const invalidStep = approvalSteps.some(
      (step) =>
        !step.name.trim() ||
        !step.approver_role.trim() ||
        !Number.isFinite(Number(step.min_amount)) ||
        Number(step.min_amount) < 0 ||
        (step.max_amount !== "" &&
          (!Number.isFinite(Number(step.max_amount)) ||
            Number(step.max_amount) < Number(step.min_amount)))
    );

    if (invalidStep) {
      alert("Please check the approval step names, roles and amount ranges.");
      return;
    }

    const saved = await onSave({
      ...form,
      approval_steps: approvalSteps.map((step, index) => ({
        ...step,
        sequence: index + 1,
        min_amount: Number(step.min_amount || 0),
        max_amount:
          step.max_amount === "" ? null : Number(step.max_amount),
      })),
    });

    if (saved) requestClose();
  }

  return (
    <div
      className={`modal-backdrop ${closing ? "is-closing" : ""}`}
      onMouseDown={requestClose}
      onAnimationEnd={finishClose}
    >
      <form
        className={`edit-modal edit-modal-wide ${closing ? "is-closing" : ""}`}
        onSubmit={submit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">WORKFLOW SETTINGS</span>
            <h2>Edit workflow</h2>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={requestClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="edit-modal-content">
          <div className="editor-section">
            <div className="editor-section-heading">
              <div>
                <h3>General information</h3>
                <p>Basic details about this approval workflow.</p>
              </div>
            </div>

            <label className="form-field">
              Workflow name
              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                minLength={2}
              />
            </label>

            <label className="form-field">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                rows={3}
              />
            </label>

            <div className="form-row">
              <label className="form-field">
                Department
                <input
                  name="department"
                  value={form.department}
                  onChange={updateField}
                />
              </label>

              <label className="form-field">
                Currency
                <select
                  name="currency"
                  value={form.currency}
                  onChange={updateField}
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </label>
            </div>
          </div>

          <div className="editor-section approval-editor-section">
            <div className="editor-section-heading">
              <div>
                <h3>Approval sequence</h3>
                <p>Define who approves requests and under which amount ranges.</p>
              </div>

              <span className="step-total">
                {approvalSteps.length} steps
              </span>
            </div>

            <div className="step-editor-list">
              {approvalSteps.map((step, index) => (
                <div className="step-editor-card" key={index}>
                  <div className="step-editor-header">
                    <div className="step-editor-title">
                      <span className="step-editor-number">
                        {index + 1}
                      </span>
                      <strong>Approval step {index + 1}</strong>
                    </div>

                    <div className="step-editor-actions">
                      <button
                        type="button"
                        className="step-icon-button"
                        title="Move up"
                        disabled={index === 0}
                        onClick={() => moveStep(index, -1)}
                      >
                        <ArrowDownUp size={15} />
                      </button>

                      <button
                        type="button"
                        className="step-icon-button remove-step-button"
                        title="Remove step"
                        disabled={approvalSteps.length === 1}
                        onClick={() => removeStep(index)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="form-row">
                    <label className="form-field">
                      Step name
                      <input
                        value={step.name}
                        onChange={(event) =>
                          updateStep(index, "name", event.target.value)
                        }
                        placeholder="e.g. Manager Approval"
                        required
                      />
                    </label>

                    <label className="form-field">
                      Approver role
                      <input
                        value={step.approver_role}
                        onChange={(event) =>
                          updateStep(index, "approver_role", event.target.value)
                        }
                        placeholder="e.g. Finance Manager"
                        required
                      />
                    </label>
                  </div>

                  <div className="form-row">
                    <label className="form-field">
                      Minimum amount ({form.currency})
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={step.min_amount}
                        onChange={(event) =>
                          updateStep(index, "min_amount", event.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="form-field">
                      Maximum amount ({form.currency})
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={step.max_amount}
                        onChange={(event) =>
                          updateStep(index, "max_amount", event.target.value)
                        }
                        placeholder="No maximum"
                      />
                    </label>
                  </div>

                  <p className="step-helper">
                    Leave maximum amount empty for no upper limit.
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="add-step-button"
              onClick={addStep}
            >
              <Plus size={16} />
              Add approval step
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="button button-secondary"
            onClick={requestClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="button button-primary"
            disabled={saving}
          >
            {saving ? (
              <LoaderCircle size={16} className="spin" />
            ) : (
              <Check size={16} />
            )}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}


function App({ onSignOut }) {
  const location = useLocation();
  const currentRoute = dashboardRoutes[location.pathname] || dashboardRoutes["/"];
  const isDashboardPage = [
    "/",
    "/workflows",
    "/active-workflows",
    "/archived",
  ].includes(location.pathname);
const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [activityEvents, setActivityEvents] = useState([]);
const [activityLoading, setActivityLoading] = useState(false);
const [activityError, setActivityError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const requestWorkflows = useCallback(async () => {
    const data = await apiRequest("/api/workflows");
    return data.workflows || [];
  }, []);

  const loadWorkflows = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      setWorkflows(await requestWorkflows());
    } catch (err) {
      setError(err.message || "Unable to load workflows.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [requestWorkflows]);

  useEffect(() => {
    let cancelled = false;

    requestWorkflows()
      .then((nextWorkflows) => {
        if (!cancelled) setWorkflows(nextWorkflows);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Unable to load workflows.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestWorkflows]);

  const filteredWorkflows = useMemo(() => {
    return workflows.filter((workflow) => {
      const routeStatus = currentRoute.status;
      const matchesStatus =
        routeStatus === "all"
          ? statusFilter === "all" || workflow.status === statusFilter
          : workflow.status === routeStatus;

      const searchText = search.trim().toLowerCase();
      const matchesSearch =
        !searchText ||
        [workflow.name, workflow.description, workflow.department]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(searchText));

      return matchesStatus && matchesSearch;
    });
  }, [workflows, search, statusFilter, currentRoute.status]);

  const counts = useMemo(() => ({
    total: workflows.length,
    active: workflows.filter((item) => item.status === "active").length,
    draft: workflows.filter((item) => item.status === "draft").length,
    archived: workflows.filter((item) => item.status === "archived").length,
  }), [workflows]);

  async function loadActivityEvents(workflowId) {
  setActivityLoading(true);
  setActivityError("");

  try {
    const data = await apiRequest(
      `/api/workflows/${workflowId}/events`
    );

    setActivityEvents(data.events || []);
  } catch (err) {
    setActivityEvents([]);
    setActivityError(err.message || "Unable to load activity history.");
  } finally {
    setActivityLoading(false);
  }
}

  async function openWorkflow(id) {
  setSelectedId(id);
  setSelectedWorkflow(null);
  setActivityEvents([]);
  setError("");

  try {
    const data = await apiRequest(`/api/workflows/${id}`);

    setSelectedWorkflow(data.workflow);

    await loadActivityEvents(id);
  } catch (err) {
    setError(err.message);
    setSelectedId(null);
    setSelectedWorkflow(null);
  }
}

  async function changeStatus(status) {
    if (!selectedWorkflow) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(
        `/api/workflows/${selectedWorkflow.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

     setSelectedWorkflow(data.workflow);

await loadActivityEvents(selectedWorkflow.id);

setNotice(
  `Workflow ${status === "active" ? "activated" : status === "draft" ? "returned to draft" : "archived"}.`
);

await loadWorkflows(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveWorkflow(changes) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest(`/api/workflows/${selectedWorkflow.id}`, {
        method: "PUT",
        body: JSON.stringify(changes),
      });

      setSelectedWorkflow(data.workflow);

await loadActivityEvents(selectedWorkflow.id);

setNotice("Workflow details saved.");

await loadWorkflows(true);
  return true;

    } catch (err) {
      setError(err.message);
  return false;
    } finally {
      setBusy(false);
    }
  }

  function handleDashboardNavigation() {
    setSearch("");
    setMobileNavOpen(false);
  }

  return (
    <div className="app-shell">
      <aside
  className={`sidebar
    ${mobileNavOpen ? "sidebar-open" : ""}
    ${sidebarCollapsed ? "sidebar-collapsed" : ""}
  `}
>
     <div className="brand">
  <div className="brand-identity">
    <div className="brand-mark">
      <Workflow size={21} strokeWidth={2.2} />
    </div>
    <span className="brand-name">flowpilot</span>
  </div>

  <button
    className="sidebar-toggle"
    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
    title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
    aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
  >
    {sidebarCollapsed
      ? <PanelLeftOpen size={17} />
      : <PanelLeftClose size={17} />}
  </button>
</div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">F</div>
          <div className="workspace-copy">
            <strong>FlowPilot Workspace</strong>
            <span>Demo workspace</span>
          </div>
          <ChevronDown size={15} />
        </div>


<div className="nav-group">
  <span className="nav-label">WORKSPACE</span>

  <NavLink
    to="/"
    end
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Overview"
  >
    <LayoutDashboard size={17} />
    <span className="nav-text">Overview</span>
  </NavLink>

  <NavLink
    to="/workflows"
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Workflows"
  >
    <Workflow size={17} />
    <span className="nav-text">Workflows</span>
    <span className="nav-count">{counts.total}</span>
  </NavLink>

  <NavLink
    to="/active-workflows"
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Active workflows"
  >
    <CheckCircle2 size={17} />
    <span className="nav-text">Active workflows</span>
  </NavLink>

  <NavLink
    to="/archived"
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Archived"
  >
    <Archive size={17} />
    <span className="nav-text">Archived</span>
  </NavLink>
</div>


<div className="nav-group nav-group-preferences">
  <span className="nav-label">PREFERENCES</span>

  <NavLink
    to="/settings"
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Settings"
  >
    <Settings2 size={17} />
    <span className="nav-text">Settings</span>
  </NavLink>

  <NavLink
    to="/support"
    className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
    onClick={handleDashboardNavigation}
    title="Help & Support"
  >
    <CircleHelp size={17} />
    <span className="nav-text">Help &amp; Support</span>
  </NavLink>
</div>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-heading">
              <span className="connection-indicator" />
              Connected to database
            </div>
            <span>Workspace records are synced</span>
          </div>

          <div className="user-profile-container">
  {profileMenuOpen && (
    <div className="profile-menu">
      <button className="profile-signout" onClick={onSignOut}>
        <LogOut size={16} />
        Sign out
      </button>
    </div>
  )}

  <button
    type="button"
    className="user-profile"
    onClick={() => setProfileMenuOpen((open) => !open)}
    aria-label="Open account menu"
    aria-expanded={profileMenuOpen}
    title="Account options"
  >
    <div className="user-avatar">FP</div>

    <div className="user-copy">
      <strong>Workspace Admin</strong>
      <span>Administrator</span>
    </div>
  </button>
</div>
        </div>
      </aside>

      {mobileNavOpen && (
        <button
          className="mobile-nav-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

           <div className="breadcrumb">
  <span>Workspace</span>
  <ChevronRight size={14} />
  <strong>
    {currentRoute.label}
  </strong>
</div>
          </div>

          <div className="topbar-actions">
            <span className="environment-label">
              <span className="connection-indicator" /> Live data
            </span>
            <button
              className="icon-button refresh-button"
              onClick={() => loadWorkflows(true)}
              disabled={refreshing}
              title="Refresh workflows"
            >
              <RefreshCw size={17} className={refreshing ? "spin" : ""} />
            </button>
          </div>
        </header>

        <div className="page-content" key={location.pathname}>
          {isDashboardPage ? (
            <>
          <section className="page-heading">
            <div>
              <div className="eyebrow">WORKSPACE OVERVIEW</div>
              <h1>Good to see you.</h1>
              <p>Manage your team's approval workflows in one place.</p>
            </div>
            <button
              className="button button-secondary"
              onClick={() => loadWorkflows(true)}
              disabled={refreshing}
            >
              <RefreshCw size={15} className={refreshing ? "spin" : ""} />
              Refresh data
            </button>
          </section>

          {error && (
            <div className="alert alert-error">
              <Activity size={17} />
              <span>{error}</span>
              <button onClick={() => setError("")}><X size={16} /></button>
            </div>
          )}

          {notice && (
            <div className="alert alert-success">
              <CheckCircle2 size={17} />
              <span>{notice}</span>
              <button onClick={() => setNotice("")}><X size={16} /></button>
            </div>
          )}

          <section className="stats-grid">
            <StatCard
              label="Total workflows"
              value={loading ? "—" : counts.total}
              icon={Workflow}
              detail="Across this workspace"
              loading={loading}
            />
            <StatCard
              label="Active"
              value={loading ? "—" : counts.active}
              icon={CheckCircle2}
              detail="Currently in use"
              loading={loading}
            />
            <StatCard
              label="Drafts"
              value={loading ? "—" : counts.draft}
              icon={Clock3}
              detail="Awaiting activation"
              loading={loading}
            />
            <StatCard
              label="Archived"
              value={loading ? "—" : counts.archived}
              icon={Archive}
              detail="No longer in use"
              loading={loading}
            />
          </section>

          <section className="workflows-section">
            <div className="section-heading directory-heading">
              <div>
                <h2>Workflows</h2>
                <p>View and manage your approval processes.</p>
              </div>
              <div className="directory-actions">
                <button
                  className="button button-secondary"
                  onClick={() => loadWorkflows(true)}
                  disabled={refreshing}
                >
                  <RefreshCw size={15} className={refreshing ? "spin" : ""} />
                  Refresh
                </button>
              </div>
            </div>

            <div className="table-toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search workflows..."
                  aria-label="Search workflows"
                />
                {search && (
                  <button onClick={() => setSearch("")} aria-label="Clear search">
                    <X size={15} />
                  </button>
                )}
              </div>

              <label className="filter-select">
                <Filter size={15} />
                <select
                  value={currentRoute.status === "all" ? statusFilter : currentRoute.status}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                  disabled={currentRoute.status !== "all"}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <ChevronDown size={14} />
              </label>

              <span className="result-count">
                {filteredWorkflows.length} of {workflows.length}
              </span>
            </div>

            <div className="table-container">
              {loading ? (
                <WorkflowTableSkeleton />
              ) : (
                <WorkflowTable
                  workflows={filteredWorkflows}
                  onSelect={openWorkflow}
                  selectedId={selectedId}
                />
              )}
            </div>

            <div className="table-footer">
              <span>
                Showing {filteredWorkflows.length} workflow
                {filteredWorkflows.length === 1 ? "" : "s"}
              </span>
              <span>Synced with FlowPilot database</span>
            </div>
          </section>

          <footer className="page-footer">
            <span>FlowPilot <span className="footer-separator">·</span> Approval workflow management</span>
            <span>Workspace data is stored securely</span>
          </footer>
            </>
          ) : location.pathname === "/settings" ? (
            <Settings />
          ) : (
            <Support />
          )}
        </div>
      </main>

        {(selectedWorkflow || selectedId) && (
      <WorkflowPanel
      key={selectedId}
  workflow={selectedWorkflow}
  events={activityEvents}
  eventsLoading={activityLoading}
  eventsError={activityError}
  onClose={() => {
    setSelectedWorkflow(null);
    setSelectedId(null);
    setActivityEvents([]);
    setActivityError("");
  }}
  onEdit={() => setEditing(true)}
  onStatusChange={changeStatus}
  busy={busy}
/>
      )}

      {editing && selectedWorkflow && (
        <EditModal
          workflow={selectedWorkflow}
          onClose={() => setEditing(false)}
          onSave={saveWorkflow}
          saving={busy}
        />
      )}
    </div>
  );
}

export default App;
