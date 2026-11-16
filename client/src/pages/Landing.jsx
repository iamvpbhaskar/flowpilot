import { Fragment, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  FileCheck2,
  GitBranch,
  Layers3,
  Network,
  Sparkles,
  Workflow,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Landing.css";

const MCP_ENDPOINT = "https://flowpilot-api-rf0e.onrender.com/mcp";
const CLAUDE_CONNECTOR_URL = "https://claude.ai/customize/connectors";
const CLAUDE_SETUP_GUIDE = "https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp";

const features = [
  {
    icon: Workflow,
    title: "Workflow Management",
    description: "Keep every approval process organized in one clear workspace.",
    tone: "forest",
  },
  {
    icon: GitBranch,
    title: "Structured Approval Processes",
    description: "Set approval steps, roles and limits to fit how your team works.",
    tone: "teal",
  },
  {
    icon: Activity,
    title: "Workflow Tracking",
    description: "See status, changes and activity without chasing updates.",
    tone: "amber",
  },
  {
    icon: Sparkles,
    title: "AI & MCP Integration",
    description: "Connect Claude through MCP to create and manage workflows with natural language.",
    tone: "violet",
  },
];

const steps = [
  "Create a workflow.",
  "Configure approval steps.",
  "Manage and track approvals.",
];

const integrationLayers = [
  { icon: Sparkles, eyebrow: "AI ASSISTANT", title: "Claude AI", tone: "violet" },
  { icon: Network, eyebrow: "COMMUNICATION", title: "MCP Server", tone: "mint" },
  { icon: Workflow, eyebrow: "APPLICATION", title: "FlowPilot API", tone: "forest" },
  { icon: Database, eyebrow: "DATA LAYER", title: "Supabase / PostgreSQL", tone: "blue" },
];

const workflowStages = [
  { label: "AI Request", tone: "violet" },
  { label: "MCP Connection", tone: "mint" },
  { label: "Workflow Operation", tone: "forest" },
  { label: "Approval Workflow", tone: "lime" },
];

function ProductPreview() {
  return (
    <div className="landing-preview" aria-label="FlowPilot workflow dashboard preview">
      <div className="preview-header">
        <div className="preview-brand-mark"><Workflow size={16} /></div>
        <div>
          <span className="preview-overline">WORKSPACE</span>
          <strong>Approval workflows</strong>
        </div>
        <span className="preview-live"><i /> Live</span>
      </div>

      <div className="preview-summary">
        <div>
          <span>Workflows</span>
          <strong>12</strong>
        </div>
        <div>
          <span>Active</span>
          <strong>08</strong>
        </div>
        <div>
          <span>In review</span>
          <strong>04</strong>
        </div>
      </div>

      <div className="preview-list-heading">
        <span>RECENT WORKFLOWS</span>
        <span>Updated today</span>
      </div>

      <div className="preview-workflow-row">
        <span className="preview-row-icon preview-row-icon-forest"><FileCheck2 size={16} /></span>
        <span className="preview-row-copy"><strong>Purchase request</strong><small>Finance · 3 steps</small></span>
        <span className="preview-status preview-status-active">Active</span>
      </div>
      <div className="preview-workflow-row">
        <span className="preview-row-icon preview-row-icon-blue"><Layers3 size={16} /></span>
        <span className="preview-row-copy"><strong>Contract review</strong><small>Legal · 2 steps</small></span>
        <span className="preview-status preview-status-draft">Draft</span>
      </div>

      <div className="preview-activity">
        <CheckCircle2 size={15} />
        <span><strong>Approval recorded</strong><small>Purchase request · just now</small></span>
        <ArrowRight size={14} />
      </div>
    </div>
  );
}

function McpShowcase() {
  const [copyStatus, setCopyStatus] = useState("idle");

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(MCP_ENDPOINT);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <section className="landing-mcp" aria-labelledby="landing-mcp-title">
      <div className="landing-mcp-heading">
        <span className="landing-section-kicker">AI-POWERED WORKFLOW AUTOMATION</span>
        <h2 id="landing-mcp-title">Bring AI into your approval workflows.</h2>
        <p>
          Connect Claude with FlowPilot through MCP and manage workflows using
          natural language. Bridge AI assistants with your workflow infrastructure.
        </p>
      </div>

      <section className="mcp-connection-card" aria-labelledby="mcp-connect-title">
        <div className="mcp-connection-card-top">
          <div className="mcp-connection-copy">
            <span className="mcp-connection-kicker">HOSTED MCP CONNECTION</span>
            <h3 id="mcp-connect-title">Connect your FlowPilot workspace</h3>
            <p>Bring your approval workflows into Claude using our hosted MCP integration.</p>
          </div>

          <div className="mcp-connection-illustration" aria-label="FlowPilot connects to Claude through MCP">
            <div className="mcp-connect-brand mcp-connect-flowpilot">
              <span className="mcp-connect-icon"><Workflow size={19} /></span>
              <span>FlowPilot</span>
            </div>
            <span className="mcp-connect-link" aria-hidden="true"><i /></span>
            <div className="mcp-connect-brand mcp-connect-server">
              <span className="mcp-connect-icon"><Network size={18} /></span>
              <span>MCP</span>
            </div>
            <span className="mcp-connect-link" aria-hidden="true"><i /></span>
            <div className="mcp-connect-brand mcp-connect-claude">
              <span className="mcp-connect-icon"><Sparkles size={18} /></span>
              <span>Claude</span>
            </div>
          </div>
        </div>

        <div className="mcp-connection-actions">
          <div className="mcp-endpoint-field">
            <span className="mcp-endpoint-label">HOSTED SERVER URL</span>
            <code>{MCP_ENDPOINT}</code>
          </div>
          <div className="mcp-connection-controls">
            <button className="mcp-copy-button" type="button" onClick={copyEndpoint}>
              {copyStatus === "copied" ? <Check size={15} /> : <Copy size={15} />}
              {copyStatus === "copied" ? "Copied" : "Copy MCP URL"}
            </button>
            <a
              className="mcp-connect-button"
              href={CLAUDE_CONNECTOR_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="claude-3d-mark" aria-hidden="true">
                <Sparkles size={15} strokeWidth={2.2} />
              </span>
              Connect with Claude
              <ExternalLink size={15} />
            </a>
          </div>
        </div>

        <div className="mcp-connection-footnote">
          <span aria-live="polite">
            {copyStatus === "failed"
              ? "Copy unavailable. Select the URL to copy it manually."
              : "Opens Claude in a new tab. Add the URL in custom connectors to complete setup."}
          </span>
          <a href={CLAUDE_SETUP_GUIDE} target="_blank" rel="noopener noreferrer">
            Setup guide <ArrowRight size={13} />
          </a>
        </div>
      </section>

      <div className="landing-mcp-showcase">
        <section className="mcp-architecture" aria-label="MCP integration architecture">
          <div className="mcp-panel-heading">
            <div>
              <span className="mcp-panel-kicker">CONNECTED SYSTEMS</span>
              <h3>One clear path from prompt to process</h3>
            </div>
            <span className="mcp-connected"><i /> CONNECTED</span>
          </div>

          <div className="mcp-integration-flow">
            {integrationLayers.map(({ icon: Icon, eyebrow, title, tone }, index) => (
              <Fragment key={title}>
                <article className={`mcp-layer tone-${tone}`}>
                  <span className="mcp-layer-icon"><Icon size={19} strokeWidth={1.8} /></span>
                  <span className="mcp-layer-eyebrow">{eyebrow}</span>
                  <strong>{title}</strong>
                </article>
                {index < integrationLayers.length - 1 && (
                  <span className="mcp-connector" aria-hidden="true"><i /></span>
                )}
              </Fragment>
            ))}
          </div>

          <div className="mcp-architecture-caption">
            <span><Bot size={14} /> AI assistant</span>
            <span><Network size={14} /> Communication layer</span>
            <span><Layers3 size={14} /> Application layer</span>
            <span><Database size={14} /> Data layer</span>
          </div>
        </section>

        <section className="mcp-conversation" aria-label="Claude workflow conversation preview">
          <div className="mcp-chat-header">
            <span className="mcp-chat-avatar"><Sparkles size={17} /></span>
            <span className="mcp-chat-identity">
              <strong>Claude</strong>
              <small>Connected to FlowPilot</small>
            </span>
            <span className="mcp-chat-live"><i /> MCP ACTIVE</span>
          </div>

          <div className="mcp-messages">
            <div className="mcp-message mcp-message-user">
              <span className="mcp-message-label">YOU</span>
              <p>“Create an approval workflow for marketing expenses.”</p>
            </div>
            <div className="mcp-message mcp-message-claude">
              <span className="mcp-message-label"><Sparkles size={12} /> CLAUDE</span>
              <p>Let’s configure your approval workflow in FlowPilot.</p>
            </div>
          </div>

          <div className="mcp-progress-heading">
            <span>FROM REQUEST TO WORKFLOW</span>
            <span>4 steps</span>
          </div>
          <ol className="mcp-workflow-progress">
            {workflowStages.map(({ label, tone }, index) => (
              <li className={`mcp-progress-step tone-${tone}`} key={label}>
                <span className="mcp-progress-dot">{index + 1}</span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  );
}

export default function Landing({ authenticated = false }) {
  const primaryHref = authenticated ? "/workflows" : "/login";

  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="landing-brand" to="/" aria-label="FlowPilot home">
          <span className="landing-brand-mark"><Workflow size={18} strokeWidth={2.2} /></span>
          <span>FlowPilot</span>
        </Link>

        <nav className="landing-nav-links" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <Link className="landing-nav-cta" to={primaryHref}>
          {authenticated ? "Open workspace" : "Sign in"}
          <ArrowRight size={15} />
        </Link>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow"><i /> WORKFLOW &amp; APPROVAL AUTOMATION</span>
          <h1>Approvals, without the chaos.</h1>
          <p>Create, manage and automate your team's approval workflows in one place.</p>
          <div className="landing-hero-actions">
            <Link className="landing-button landing-button-primary" to={primaryHref}>
              {authenticated ? "Open your workspace" : "Get started"}
              <ArrowRight size={16} />
            </Link>
            {authenticated ? (
              <a className="landing-button landing-button-secondary" href="#features">Explore features</a>
            ) : (
              <Link className="landing-button landing-button-secondary" to="/login">Sign in</Link>
            )}
          </div>
          <div className="landing-hero-footnote">
            <CheckCircle2 size={15} />
            <span>One workspace for every approval path.</span>
          </div>
        </div>

        <div className="landing-hero-visual">
          <ProductPreview />
        </div>
      </section>

      <McpShowcase />

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">A clearer way to move work forward</span>
          <h2>Every approval, in context.</h2>
        </div>
        <div className="landing-feature-grid">
          {features.map(({ icon: Icon, title, description, tone }) => (
            <article className="landing-feature" key={title}>
              <span className={`landing-feature-icon tone-${tone}`}><Icon size={19} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-process" id="how-it-works">
        <div className="landing-process-heading">
          <span className="landing-section-kicker">How it works</span>
          <h2>From request to resolution.</h2>
          <p>Set up a process once. Give your team a dependable path to follow.</p>
        </div>
        <ol className="landing-steps">
          {steps.map((step, index) => (
            <li key={step}>
              <span className="landing-step-number">0{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-final-cta">
        <div>
          <span className="landing-section-kicker">FLOWPILOT WORKSPACE</span>
          <h2>Ready to streamline your approvals?</h2>
        </div>
        <Link className="landing-button landing-button-light" to={primaryHref}>
          {authenticated ? "Open your workspace" : "Access your workspace"}
          <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="landing-footer">
        <Link className="landing-brand landing-footer-brand" to="/">
          <span className="landing-brand-mark"><Workflow size={16} strokeWidth={2.2} /></span>
          <span>FlowPilot</span>
        </Link>
        <span>© {new Date().getFullYear()} FlowPilot</span>
      </footer>
    </main>
  );
}
