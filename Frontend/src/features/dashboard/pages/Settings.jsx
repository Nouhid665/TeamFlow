import { useState } from "react";
import { useOrg } from "../../organization/hooks/useOrg";
import { useMembers } from "../../organization/hooks/useMembers";
import { useInvitation } from "../../organization/hooks/useInvitations";

const Settings = () => {
  const { activeOrg, activeRole } = useOrg();
  const { members, loading, error, actionError, handleChangeRole, handleRemove } = useMembers();
  const { invitations, inviteLink, error: inviteError, canManage, handleInvite, handleRevoke } = useInvitation();

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [copied, setCopied] = useState(false);

  const canChangeRole = (m) => activeRole === "owner" && m.role !== "owner";
  const canRemove = (m) =>
    m.role !== "owner" &&
    (activeRole === "owner" || (activeRole === "admin" && m.role === "member"));

  const onInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    const ok = await handleInvite({ email, role });
    if (ok) { setEmail(""); setCopied(false); }
  };

  const onRemove = (m) => {
    if (window.confirm(`Remove ${m.username} from ${activeOrg?.name}?`)) handleRemove(m.id);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
  };

  return (
    <>
      <h1 className="page-title">Settings</h1>
      <p className="page-subtitle">{activeOrg?.name} · your role: {activeRole}</p>

      <section className="card settings-section">
        <h3>Members ({members.length})</h3>
        {loading && <p>Loading members...</p>}
        {error && <p className="form-error">{error}</p>}
        {actionError && <p className="form-error">{actionError}</p>}

        {!loading && !error && (
          <table className="table">
            <thead>
              <tr><th>Username</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.username}</td>
                  <td>{m.email}</td>
                  <td>
                    {canChangeRole(m) ? (
                      <select
                        className="select"
                        value={m.role}
                        onChange={(e) => handleChangeRole(m.id, e.target.value)}
                      >
                        <option value="admin">admin</option>
                        <option value="member">member</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${m.role}`}>{m.role}</span>
                    )}
                  </td>
                  <td>{new Date(m.joinedAt).toLocaleDateString()}</td>
                  <td>
                    {canRemove(m) && (
                      <button className="btn btn-light btn-sm" onClick={() => onRemove(m)}>
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {canManage && (
        <section className="card settings-section">
          <h3>Invite people</h3>
          <form className="invite-form" onSubmit={onInvite}>
            <input
              type="email"
              placeholder="teammate@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">member</option>
              {activeRole === "owner" && <option value="admin">admin</option>}
            </select>
            <button className="btn" type="submit">Create invite</button>
          </form>

          {inviteError && <p className="form-error">{inviteError}</p>}

          {inviteLink && (
            <div className="invite-link">
              <p>Send this link to the invited person. It is shown only once.</p>
              <code>{inviteLink}</code>
              <button className="btn btn-light btn-sm" onClick={copyLink}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}

          <h3 className="sub-heading">Pending invitations ({invitations.length})</h3>
          {invitations.length === 0 ? (
            <p>No pending invitations.</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Email</th><th>Role</th><th>Expires</th><th></th></tr>
              </thead>
              <tbody>
                {invitations.map((inv) => (
                  <tr key={inv._id}>
                    <td>{inv.email}</td>
                    <td><span className={`badge badge-${inv.role}`}>{inv.role}</span></td>
                    <td>{new Date(inv.expiresAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-light btn-sm" onClick={() => handleRevoke(inv._id)}>
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
};

export default Settings;