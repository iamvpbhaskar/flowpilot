
import { Router } from "express";

import {
  createWorkflow,
  listWorkflows,
  getWorkflow,
  updateWorkflow,
  setWorkflowStatus,
  listWorkflowEvents
} from "../services/workflow.service.js";

const router = Router();

function handleError(res, error) {
  console.error(error);

  const message = error.message || "Something went wrong";

  const status = message.toLowerCase().includes("not found")
    ? 404
    : 400;

  return res.status(status).json({
    success: false,
    error: message
  });
}

// Create workflow
router.post("/", async (req, res) => {
  try {
    const workflow = await createWorkflow(req.body, "web", req.user.workspace);

    res.status(201).json({
      success: true,
      workflow
    });
  } catch (error) {
    handleError(res, error);
  }
});

// List workflows
router.get("/", async (req, res) => {
  try {
    const workflows = await listWorkflows(
      {
        status: req.query.status,
        department: req.query.department
      },
      req.user.workspace
    );

    res.json({
      success: true,
      workflows
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Get one workflow
router.get("/:id", async (req, res) => {
  try {
    const workflow = await getWorkflow(req.params.id, req.user.workspace);

    res.json({
      success: true,
      workflow
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Get workflow activity history
router.get("/:id/events", async (req, res) => {
  try {
    const events = await listWorkflowEvents(
      req.params.id,
      50,
      req.user.workspace
    );

    res.json({
      success: true,
      events
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Update workflow
router.put("/:id", async (req, res) => {
  try {
    const workflow = await updateWorkflow(
      req.params.id,
      req.body,
      "web",
      req.user.workspace
    );

    res.json({
      success: true,
      workflow
    });
  } catch (error) {
    handleError(res, error);
  }
});

// Change status
router.patch("/:id/status", async (req, res) => {
  try {
    const workflow = await setWorkflowStatus(
      req.params.id,
      req.body.status,
      "web",
      req.user.workspace
    );

    res.json({
      success: true,
      workflow
    });
  } catch (error) {
    handleError(res, error);
  }
});

export default router;
