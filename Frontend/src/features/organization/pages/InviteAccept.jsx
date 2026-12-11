import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import { acceptInvitation } from "../../../api/org.api";
import "../../dashboard/dashboard.scss";

const InviteAccept = () => {
  const { token } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onAccept = async () => {
    setSubmitting(true);
    setError("");
    try {
      const data = await acceptInvitation(token);
      // open the dashboard directly in the org they just joined
      localStorage.setItem("activeOrgId", data.organization);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not accept the invitation");
      setSubmitting(false);
    }
  };

  return (
    <div className="dash">
      <div className="create-org">
        <div className="card">
          <h1 className="page-title">You've been invited</h1>
          <p className="page-subtitle">
            Signed in as <strong>{user?.email}</strong>. The invitation must have been sent to this email.
          </p>
          {error && <p className="form-error">{error}</p>}
          <button className="btn" onClick={onAccept} disabled={submitting}>
            {submitting ? "Joining..." : "Accept invitation"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteAccept;