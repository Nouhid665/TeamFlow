import { Link } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { useOrg } from "../../organization/hooks/useOrg";
import { useOverview } from "../../organization/hooks/useOverview";

const Stat = ({ label, value, hint, tone }) => (
  <div className="card stat">
    <p className="stat-label">{label}</p>
    <p className={`stat-value ${tone || ""}`}>{value}</p>
    {hint && <p className="stat-hint">{hint}</p>}
  </div>
);

const Overview = () => {
  const { user } = useAuth();
  const { activeOrg } = useOrg();
  const { data, loading, error } = useOverview();

  return (
    <>
      <h1 className="page-title">Overview</h1>
      <p className="page-subtitle">
        Hi {user?.username}, here is where {activeOrg?.name} stands.
      </p>

      {loading && <p>Loading...</p>}
      {error && <p className="form-error">{error}</p>}

      {data && (
        <>
          <div className="grid grid-3">
            <Stat label="Active projects" value={data.projects.active} />
            <Stat
              label="Tasks done"
              value={`${data.tasks.byStatus.DONE} / ${data.tasks.total}`}
            />
            <Stat label="My open tasks" value={data.tasks.myOpen} />
            <Stat
              label="Overdue"
              value={data.tasks.overdue}
              tone={data.tasks.overdue > 0 ? "danger" : ""}
            />
            <Stat
              label="Blocked"
              value={data.tasks.blocked}
              hint="Waiting on an unfinished task"
              tone={data.tasks.blocked > 0 ? "warn" : ""}
            />
            <Stat
              label="Needs an owner"
              value={data.tasks.needsOwner}
              hint="High or urgent, unassigned"
              tone={data.tasks.needsOwner > 0 ? "warn" : ""}
            />
          </div>

          <section className="card settings-section overview-list">
            <h3>Most overdue</h3>
            {data.overdueTasks.length === 0 ? (
              <p>Nothing is overdue. 🎉</p>
            ) : (
              <table className="table">
                <thead>
                  <tr><th>Task</th><th>Priority</th><th>Status</th><th>Was due</th></tr>
                </thead>
                <tbody>
                  {data.overdueTasks.map((t) => (
                    <tr key={t._id}>
                      <td><Link to={`/dashboard/projects/${t.project}`}>{t.title}</Link></td>
                      <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                      <td><span className="badge">{t.status.replace("_", " ")}</span></td>
                      <td>{new Date(t.deadline).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </>
  );
};

export default Overview;