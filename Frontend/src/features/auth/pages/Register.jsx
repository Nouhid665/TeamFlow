import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const Register = () => {
  const { handleRegister } = useAuth();  
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const success = await handleRegister({ username, email, password });

    setSubmitting(false);

    if (success) {
      navigate("/dashboard", { replace: true });
    } else {
      setError("Registration failed. Please try again.");
    }
    if (success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          <img src="/logo.png" alt="TeamFlow" />
          TeamFlow
        </Link>

        <div className="auth-heading">
          <h1>Create your account</h1>
          <p>Start managing your team's work with TeamFlow.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>

        </form>

        <div className="auth-footer">
          Already have an account?
          <Link to="/login" state={location.state}>Log in</Link> 
        </div>

        <Link to="/" className="back-home">
          ← Back to home
        </Link>

      </div>
    </div>
  );
};

export default Register;
