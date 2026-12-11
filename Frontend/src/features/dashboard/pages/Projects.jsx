import { useState } from "react";
import { useOrg } from "../../organization/hooks/useOrg";
import { useProjects } from "../../organization/hooks/useProjects";
import {Link} from "react-router-dom";

const STATUSES = ["planning", "active", "on_hold", "completed"];

const Projects = () => {
  const { activeRole } = useOrg();
  const canManage = activeRole === "owner" || activeRole === "admin";

  const [showArchived, setShowArchived] = useState(false);
  const { projects, loading, error, handleCreate, handleUpdate } = useProjects(showArchived);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setFormError("Project name is required");

    setSubmitting(true);
    setFormError("");
    const values = { name, description };
    if (deadline) values.deadline = deadline; // an empty string would fail date casting
    const result = await handleCreate(values);

    if (result.ok) {
      setName(""); setDescription(""); setDeadline("");
    } else {
      setFormError(result.message);
    }
    setSubmitting(false);
  };

  const onUpdate = async (projectId, updates) => {
    setActionError("");
    const result = await handleUpdate(projectId, updates);
    if (!result.ok) setActionError(result.message);
  };

  return (
    <>
      <h1 className="page-title">Projects</h1>
      <p className="page-subtitle">Everything your team is working on.</p>

      {canManage && (
        <section className="card settings-section">
          <h3>New project</h3>
          <form className="project-form" onSubmit={onCreate}>
            <input
              type="text"
              placeholder="Project name"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Short description (optional)"
              value={description}
              maxLength={1000}
              onChange={(e) => setDescription(e.target.value)}
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create project"}
            </button>
          </form>
          {formError && <p className="form-error">{formError}</p>}
        </section>
      )}

      <div className="projects-toolbar">
        <h3>{showArchived ? "Archived projects" : "Active projects"} ({projects.length})</h3>
        <button className="btn btn-light btn-sm" onClick={() => setShowArchived((v) => !v)}>
          {showArchived ? "Show active" : "Show archived"}
        </button>
      </div>

      {loading && <p>Loading projects...</p>}
      {error && <p className="form-error">{error}</p>}
      {actionError && <p className="form-error">{actionError}</p>}

      {!loading && !error && projects.length === 0 && (
        <p className="page-subtitle">
          {showArchived ? "No archived projects." : "No projects yet."}
        </p>
      )}

      <div className="grid grid-3">
        {projects.map((p) => (
          <div className="card project-card" key={p._id}>
            <div className="project-head">
              <h3><Link to={`/dashboard/projects/${p._id}`}>{p.name}</Link></h3>
              <span className={`badge badge-${p.status}`}>{p.status.replace("_", " ")}</span>
            </div>
            <p>{p.description || "No description"}</p>
            {p.deadline && (
              <p className="project-meta">
                Deadline: {new Date(p.deadline).toLocaleDateString()}
              </p>
            )}

            {canManage && (
              <div className="project-actions">
                {p.status !== "archived" ? (
                  <>
                    <select
                      className="select"
                      value={p.status}
                      onChange={(e) => onUpdate(p._id, { status: e.target.value })}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s.replace("_", " ")}</option>
                      ))}
                    </select>
                    <button
                      className="btn btn-light btn-sm"
                      onClick={() => onUpdate(p._id, { status: "archived" })}
                    >
                      Archive
                    </button>
                  </>
                ) : (
                  <button
                    className="btn btn-light btn-sm"
                    onClick={() => onUpdate(p._id, { status: "active" })}
                  >
                    Restore
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default Projects;