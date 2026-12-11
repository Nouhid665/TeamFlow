import { Link } from "react-router-dom";
import "./Landing.scss";

const problems = [
  { title: "Scattered information", text: "Tasks live in one tool, decisions in meeting notes, context in docs nobody can find." },
  { title: "Blockers found too late", text: "A task waits on another task, and the team only notices when the deadline is close." },
  { title: "\"What did we decide?\"", text: "Digging through old transcripts to answer one question wastes hours every week." },
];

const features = [
  { title: "Projects and tasks", text: "Assign work, set priorities and deadlines, track status in one place." },
  { title: "Dependencies and blockers", text: "See which tasks are blocked and what is holding the project back." },
  { title: "Ask your documents", text: "Upload meeting notes and docs, ask questions in plain language, get answers with sources." },
  { title: "Workspaces and roles", text: "Separate workspaces per team with Owner, Admin and Member permissions." },
];

const steps = [
  "Create a project and invite your team.",
  "Upload meeting notes and documents.",
  "Search your project knowledge and spot blockers early.",
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="nav">
        <Link to="/" className="logo">
          <img src="/logo.png" alt="TeamFlow"/>
          TeamFlow
        </Link>
        <div className="nav-actions">
          <Link to="/login">Log in</Link>
          <Link to="/register" className="btn">Sign up</Link>
        </div>
      </header>

      <section className="hero">
        <h1>Connect your team's tasks, meetings and docs.</h1>
        <p>TeamFlow helps small dev teams find blockers before they delay a release.</p>
        <Link to="/register" className="btn btn-large">Get started</Link>
      </section>

      <section className="section">
        <h2>The problem</h2>
        <div className="grid grid-3">
          {problems.map((p) => (
            <div className="card" key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>What TeamFlow does</h2>
        <div className="grid grid-2">
          {features.map((f) => (
            <div className="card" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="grid grid-3">
          {steps.map((s, i) => (
            <div className="card" key={s}>
              <span className="step">{i + 1}</span>
              <p>{s}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>Ready to try TeamFlow?</h2>
        <Link to="/register" className="btn btn-light btn-large">Get started</Link>
      </section>

      <footer className="footer">
        <span>© {new Date().getFullYear()} TeamFlow</span>
        <a href="https://github.com/your-username/teamflow">GitHub</a>
      </footer>
    </div>
  );
}