import { useState, Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { useOrg } from "../../organization/hooks/useOrg";
import { useMembers } from "../../organization/hooks/useMembers";
import { useTasks } from "../../organization/hooks/useTasks";

const STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const label = (s) => s.replace("_", " ");

const ProjectDetail = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const { activeRole } = useOrg();
  const { members } = useMembers();

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState(""); // applied on submit, so we don't fetch on every keystroke
  const [openDeps, setOpenDeps] = useState(null); // taskId whose panel is open


  const { project, tasks, loading, error, handleCreate, handleUpdate, handleDelete, handleAddDep, handleRemoveDep } =
    useTasks(projectId, { status: statusFilter, priority: priorityFilter, q });

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [assignee, setAssignee] = useState("");
  const [deadline, setDeadline] = useState("");
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  const isManager = activeRole === "owner" || activeRole === "admin";
  const nameOf = (userId) => members.find((m) => m.userId === userId)?.username || "Unassigned";

  // same rules as the backend, only to decide which controls to show
  const canEditStatus = (t) => isManager || t.createdBy === user?.id || t.assignee === user?.id;
  const canEditDetails = (t) => isManager || t.createdBy === user?.id;

  const onCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return setFormError("Task title is required");
    setFormError("");

    const values = { title, priority };
    if (assignee) values.assignee = assignee;
    if (deadline) values.deadline = deadline;

    const result = await handleCreate(values);
    if (result.ok) { setTitle(""); setAssignee(""); setDeadline(""); setPriority("MEDIUM"); }
    else setFormError(result.message);
  };

  const onUpdate = async (taskId, updates) => {
    setActionError("");
    const result = await handleUpdate(taskId, updates);
    if (!result.ok) setActionError(result.message);
  };

  const onDelete = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    setActionError("");
    const result = await handleDelete(t._id);
    if (!result.ok) setActionError(result.message);
  };
  const onAddDep = async (taskId, depId) => {
    if (!depId) return;
    setActionError("");
    const result = await handleAddDep(taskId, depId);
    if (!result.ok) setActionError(result.message);
  };
  const onRemoveDep = async (taskId, depId) => {
    setActionError("");
    const result = await handleRemoveDep(taskId, depId);
    if (!result.ok) setActionError(result.message);
  }

  const onSearch = (e) => { e.preventDefault(); setQ(searchInput.trim()); };

  if (error && !project) {
    return (
      <>
        <p className="form-error">{error}</p>
        <Link to="/dashboard/projects">← Back to projects</Link>
      </>
    );
  }

  const archived = project?.status === "archived";

  return (
    <>
      <Link to="/dashboard/projects" className="back-link">← Projects</Link>
      <h1 className="page-title">{project?.name || "Loading..."}</h1>
      <p className="page-subtitle">{project?.description || "Tasks for this project."}</p>

      {archived ? (
        <p className="page-subtitle">This project is archived. Restore it to add tasks.</p>
      ) : (
        <section className="card settings-section">
          <h3>New task</h3>
          <form className="project-form" onSubmit={onCreate}>
            <input type="text" placeholder="Task title" value={title} maxLength={120}
              onChange={(e) => setTitle(e.target.value)} />
            <select className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select className="select" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m.userId} value={m.userId}>{m.username}</option>)}
            </select>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            <button className="btn" type="submit">Add task</button>
          </form>
          {formError && <p className="form-error">{formError}</p>}
        </section>
      )}

      <div className="task-toolbar">
        <form onSubmit={onSearch} className="task-search">
          <input type="text" placeholder="Search tasks..." value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)} />
          <button className="btn btn-light btn-sm" type="submit">Search</button>
        </form>
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <select className="select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {loading && <p>Loading tasks...</p>}
      {error && project && <p className="form-error">{error}</p>}
      {actionError && <p className="form-error">{actionError}</p>}

      {!loading && tasks.length === 0 && <p className="page-subtitle">No tasks found.</p>}

      {tasks.length > 0 && (
        <section className="card settings-section">
          <table className="table">
            <thead>
              <tr><th>Task</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Deadline</th><th></th></tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <Fragment key={t._id}>
                  <tr>
                    <td>
                      {t.title}
                      {t.isBlocked && (
                        <div className="blocked-note">
                          Blocked by: {t.blockedBy.map((b) => b.title).join(", ")}
                        </div>
                      )}
                    </td>
                    <td><span className={`badge badge-${t.priority}`}>{t.priority}</span></td>
                    <td>
                      {canEditStatus(t) ? (
                        <select className="select" value={t.status}
                          onChange={(e) => onUpdate(t._id, { status: e.target.value })}>
                          {STATUSES.map((s) => (
                            <option key={s} value={s} disabled={t.isBlocked && s !== "TODO"}>
                              {label(s)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="badge">{label(t.status)}</span>
                      )}
                    </td>
                    <td>
                      {canEditDetails(t) ? (
                        <select className="select" value={t.assignee || ""}
                          onChange={(e) => onUpdate(t._id, { assignee: e.target.value || null })}>
                          <option value="">Unassigned</option>
                          {members.map((m) => <option key={m.userId} value={m.userId}>{m.username}</option>)}
                        </select>
                      ) : (
                        nameOf(t.assignee)
                      )}
                    </td>
                    <td>{t.deadline ? new Date(t.deadline).toLocaleDateString() : "—"}</td>
                    <td className="row-actions">
                      <button className="btn btn-light btn-sm"
                        onClick={() => setOpenDeps(openDeps === t._id ? null : t._id)}>
                        Dependencies ({t.dependsOn.length})
                      </button>
                      {canEditDetails(t) && (
                        <button className="btn btn-light btn-sm" onClick={() => onDelete(t)}>Delete</button>
                      )}
                    </td>
                  </tr>

                  {openDeps === t._id && (
                    <tr className="deps-row">
                      <td colSpan={6}>
                        <strong>Depends on:</strong>
                        {t.dependsOn.length === 0 ? (
                          <span className="muted"> nothing</span>
                        ) : (
                          <ul className="deps-list">
                            {t.dependsOn.map((depId) => {
                              const dep = tasks.find((x) => x._id === depId);
                              return (
                                <li key={depId}>
                                  {dep ? dep.title : "(task in another view)"}
                                  {dep && <span className="badge">{label(dep.status)}</span>}
                                  {canEditDetails(t) && (
                                    <button className="btn btn-light btn-sm"
                                      onClick={() => onRemoveDep(t._id, depId)}>Remove</button>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {canEditDetails(t) && (
                          <select className="select" value=""
                            onChange={(e) => onAddDep(t._id, e.target.value)}>
                            <option value="">+ Add prerequisite...</option>
                            {tasks
                              .filter((x) => x._id !== t._id && !t.dependsOn.includes(x._id))
                              .map((x) => <option key={x._id} value={x._id}>{x.title}</option>)}
                          </select>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
};

export default ProjectDetail;