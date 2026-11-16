import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  GitBranch,
  Layers3,
  Workflow,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Landing.css";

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
];

const steps = [
  "Create a workflow.",
  "Configure approval steps.",
  "Manage and track approvals.",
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
