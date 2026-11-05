import { Workflow, Bot, Settings2, MessageCircle } from "lucide-react";

const sections = [
  {
    icon: Workflow,
    title: "Managing workflows",
    description:
      "Create approval workflows, configure approval steps, set amount limits, and manage workflow status.",
    items: [
      "Create a workflow from the dashboard.",
      "Add approver roles and configure amount ranges.",
      "Activate, edit, or archive an existing workflow.",
    ],
  },
  {
    icon: Bot,
    title: "Using Claude with FlowPilot",
    description:
      "FlowPilot supports workflow management through its Model Context Protocol (MCP) integration.",
    items: [
      "Connect your Claude client to the FlowPilot MCP endpoint.",
      "Ask Claude to create or update approval workflows.",
      "Open the dashboard to review and edit the saved workflows.",
    ],
  },
  {
    icon: Settings2,
    title: "Troubleshooting",
    description: "A few checks for common demo workspace issues.",
    items: [
      "Refresh the dashboard if workflow records are not appearing.",
      "Check your connection if a workflow update fails.",
      "Verify that the MCP endpoint is reachable if Claude cannot connect.",
    ],
  },
];

export default function Support() {
  return (
    <section className="dashboard-page dashboard-support">
      <header className="dashboard-page-heading">
        <span className="eyebrow">HELP CENTRE</span>
        <h1>How can we help?</h1>
        <p>
          Find guidance for managing approval workflows and using FlowPilot with Claude.
        </p>
      </header>

      <section className="support-content dashboard-page-content">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <article className="support-card" key={section.title}>
              <div className="support-card-icon"><Icon size={19} /></div>
              <div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
                <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </article>
          );
        })}
      </section>

      <section className="support-contact">
        <MessageCircle size={20} />
        <div>
          <h2>Still need help?</h2>
          <p>
            This is a demonstration workspace. Contact details for dedicated support
            are not configured yet.
          </p>
        </div>
      </section>
    </section>
  );
}
