import {
  Building2,
  UserRound,
  Database,
  Info,
  CheckCircle2,
} from "lucide-react";

function SettingsRow({ label, value }) {
  return (
    <div className="settings-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function Settings() {
  return (
    <section className="dashboard-page dashboard-settings">
      <header className="dashboard-page-heading">
        <span className="eyebrow">WORKSPACE CONFIGURATION</span>
        <h1>Workspace settings</h1>
        <p>View your workspace and demo environment information.</p>
      </header>

      <section className="settings-content dashboard-page-content">
        <article className="settings-card">
          <div className="settings-card-heading">
            <Building2 size={19} />
            <div>
              <h2>Workspace settings</h2>
              <p>Basic details about this workspace.</p>
            </div>
          </div>
          <SettingsRow label="Workspace name" value="FlowPilot Workspace" />
          <SettingsRow label="Workspace slug" value="flowpilot-demo" />
          <SettingsRow label="Workspace type" value="Demo" />
        </article>

        <article className="settings-card">
          <div className="settings-card-heading">
            <UserRound size={19} />
            <div>
              <h2>Account &amp; profile preferences</h2>
              <p>Current demo account and access details.</p>
            </div>
          </div>
          <SettingsRow label="Account" value="Workspace Admin" />
          <SettingsRow label="Role" value="Administrator" />
          <SettingsRow label="Authentication" value="Demo access" />
        </article>

        <article className="settings-card">
          <div className="settings-card-heading">
            <Database size={19} />
            <div>
              <h2>Application preferences</h2>
              <p>Current application and connection details.</p>
            </div>
          </div>
          <div className="settings-status">
            <CheckCircle2 size={17} />
            <span>Database connection configured</span>
          </div>
          <SettingsRow label="Application" value="FlowPilot" />
          <SettingsRow label="Environment" value="Demo" />
        </article>

        <div className="settings-notice">
          <Info size={18} />
          <p>
            These settings are currently read-only. Workspace editing, account
            management and authentication will be available when those features
            are configured.
          </p>
        </div>
      </section>
    </section>
  );
}
