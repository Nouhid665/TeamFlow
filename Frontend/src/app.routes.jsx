import { createBrowserRouter } from "react-router-dom";
import Landing from "./features/landing/Landing.jsx";
import Register from "./features/auth/pages/Register.jsx";
import Login from "./features/auth/pages/Login.jsx";
import Protected from "./features/auth/component/Protected.jsx";
import DashboardLayout from "./features/dashboard/layouts/DashboardLayout.jsx";
import Overview from "./features/dashboard/pages/Overview.jsx";
import Projects from "./features/dashboard/pages/Projects.jsx";
import Tasks from "./features/dashboard/pages/Tasks.jsx";
import Documents from "./features/dashboard/pages/Documents.jsx";
import Settings from "./features/dashboard/pages/Settings.jsx";
import PublicOnly from "./features/auth/component/PublicOnly.jsx"
import InviteAccept from "./features/organization/pages/InviteAccept.jsx";
import ProjectDetail from "../src/features/organization/pages/ProjectDetail.jsx"


export const router = createBrowserRouter([
    { path: "/", element: <Landing /> },

  {
    element: <PublicOnly />,
    children: [
      { path: "/register", element: <Register /> },
      { path: "/login", element: <Login /> },
    ],
  },
  {
    element: <Protected />,
    children: [
      { path: "/invite/:token", element: <InviteAccept /> },
      {
        path: "/dashboard",
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Overview /> },
          { path: "projects", element: <Projects /> },
          { path: "projects/:projectId", element: <ProjectDetail /> },
          { path: "tasks", element: <Tasks /> },
          { path: "documents", element: <Documents /> },
          { path: "settings", element: <Settings /> },
        ],
      },
    ],
  },

])