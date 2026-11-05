
import { supabase } from "../lib/supabase.js";

async function getWorkspaceId(workspaceSlug) {
  if (typeof workspaceSlug !== "string" || !workspaceSlug.trim()) {
    throw new Error("Workspace is required");
  }

  const { data, error } = await supabase
    .from("workspaces")
    .select("id")
    .eq("slug", workspaceSlug)
    .single();

  if (error) throw new Error(`Workspace lookup failed: ${error.message}`);

  return data.id;
}

function validateSteps(steps) {
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new Error("At least one approval step is required");
  }

  for (const step of steps) {
    if (!step.name || !step.approver_role) {
      throw new Error("Each step needs a name and approver role");
    }

    if (!Number.isInteger(step.sequence) || step.sequence < 1) {
      throw new Error("Step sequence must be a positive integer");
    }

    if (!Number.isFinite(Number(step.min_amount ?? 0))) {
      throw new Error("Minimum amount must be a valid number");
    }

    if (
      step.max_amount != null &&
      Number(step.max_amount) < Number(step.min_amount ?? 0)
    ) {
      throw new Error("Maximum amount cannot be below minimum amount");
    }
  }
}

function normalizeSteps(steps, workflowId) {
  return steps.map((step) => ({
    workflow_id: workflowId,
    name: step.name,
    approver_role: step.approver_role,
    sequence: step.sequence,
    min_amount: Number(step.min_amount ?? 0),
    max_amount: step.max_amount == null ? null : Number(step.max_amount),
    conditions: step.conditions ?? {}
  }));
}

async function recordEvent(workflowId, action, previousVersion, newVersion, changes, source) {
  const { error } = await supabase
    .from("workflow_events")
    .insert({
      workflow_id: workflowId,
      action,
      previous_version: previousVersion,
      new_version: newVersion,
      changes,
      source
    });

  if (error) {
    throw new Error(`Event recording failed: ${error.message}`);
  }
}

export async function createWorkflow(
  input,
  source = "web",
  workspaceSlug
) {
  if (!input.name?.trim()) {
    throw new Error("Workflow name is required");
  }

  validateSteps(input.approval_steps);

  const workspaceId = await getWorkspaceId(workspaceSlug);

  const { data: workflow, error } = await supabase
    .from("workflows")
    .insert({
      workspace_id: workspaceId,
      name: input.name.trim(),
      description: input.description ?? null,
      department: input.department ?? null,
      currency: input.currency ?? "INR",
      status: "draft",
      settings: input.settings ?? { prevent_self_approval: true }
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  const steps = normalizeSteps(input.approval_steps, workflow.id);

  const { data: savedSteps, error: stepsError } = await supabase
    .from("approval_steps")
    .insert(steps)
    .select();

  if (stepsError) {
    await supabase
      .from("workflows")
      .delete()
      .eq("id", workflow.id)
      .eq("workspace_id", workspaceId);
    throw new Error(`Could not save approval steps: ${stepsError.message}`);
  }

  await recordEvent(
    workflow.id,
    "created",
    null,
    1,
    { name: workflow.name },
    source
  );

  return { ...workflow, approval_steps: savedSteps };
}

export async function listWorkflows(
  filters = {},
  workspaceSlug
) {
  const workspaceId = await getWorkspaceId(workspaceSlug);

  let query = supabase
    .from("workflows")
    .select("*, approval_steps(count)")
    .eq("workspace_id", workspaceId)
    .order("updated_at", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.department) {
    query = query.eq("department", filters.department);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  return data.map((workflow) => ({
    ...workflow,
    approval_step_count: workflow.approval_steps?.[0]?.count ?? 0
  }));
}

export async function getWorkflow(
  workflowId,
  workspaceSlug
) {
  const workspaceId = await getWorkspaceId(workspaceSlug);

  const { data, error } = await supabase
    .from("workflows")
    .select("*, approval_steps(*)")
    .eq("id", workflowId)
    .eq("workspace_id", workspaceId)
    .single();

  if (error) throw new Error(error.message);

  data.approval_steps.sort((a, b) => a.sequence - b.sequence);

  return data;
}

export async function updateWorkflow(
  workflowId,
  changes,
  source = "web",
  workspaceSlug
) {
  const existing = await getWorkflow(workflowId, workspaceSlug);

  const nextSteps = changes.approval_steps ?? existing.approval_steps;

  validateSteps(nextSteps);

  const nextVersion = existing.version + 1;

  const updateData = {
    version: nextVersion,
    updated_at: new Date().toISOString()
  };

  for (const field of ["name", "description", "department", "currency", "settings"]) {
    if (changes[field] !== undefined) {
      updateData[field] = changes[field];
    }
  }

  if (updateData.name !== undefined && !updateData.name.trim()) {
    throw new Error("Workflow name cannot be empty");
  }

  const workspaceId = await getWorkspaceId(workspaceSlug);

  const { error: workflowError } = await supabase
    .from("workflows")
    .update(updateData)
    .eq("id", workflowId)
    .eq("workspace_id", workspaceId);

  if (workflowError) throw new Error(workflowError.message);

  if (changes.approval_steps !== undefined) {
    const { error: deleteError } = await supabase
      .from("approval_steps")
      .delete()
      .eq("workflow_id", workflowId);

    if (deleteError) throw new Error(deleteError.message);

    const { error: insertError } = await supabase
      .from("approval_steps")
      .insert(normalizeSteps(changes.approval_steps, workflowId));

    if (insertError) throw new Error(insertError.message);
  }

  await recordEvent(
    workflowId,
    "updated",
    existing.version,
    nextVersion,
    changes,
    source
  );

  return getWorkflow(workflowId, workspaceSlug);
}

export async function setWorkflowStatus(
  workflowId,
  status,
  source = "web",
  workspaceSlug
) {
  if (!["draft", "active", "archived"].includes(status)) {
    throw new Error("Invalid workflow status");
  }

  const existing = await getWorkflow(workflowId, workspaceSlug);

  if (status === "active") {
    validateSteps(existing.approval_steps);
  }

  const workspaceId = await getWorkspaceId(workspaceSlug);

  const { error } = await supabase
    .from("workflows")
    .update({
      status,
      version: existing.version + 1,
      updated_at: new Date().toISOString()
    })
    .eq("id", workflowId)
    .eq("workspace_id", workspaceId);

  if (error) throw new Error(error.message);

  await recordEvent(
    workflowId,
    "status_changed",
    existing.version,
    existing.version + 1,
    { status },
    source
  );

  return getWorkflow(workflowId, workspaceSlug);
}


export async function listWorkflowEvents(
  workflowId,
  limit = 50,
  workspaceSlug
) {
  // Verify that this workflow belongs to the configured workspace.
  await getWorkflow(workflowId, workspaceSlug);

  const { data, error } = await supabase
    .from("workflow_events")
    .select("*")
    .eq("workflow_id", workflowId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Could not load activity history: ${error.message}`);
  }

  return data;
}
