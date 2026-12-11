import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../dashboard.scss";
import {OrgProvider} from "../../organization/org.context"
import { useOrg } from "../../organization/hooks/useOrg";
import CreateOrganization from "../../organization/pages/CreateOrganization"

const DashboardShell = () => {
  const { orgs, loading } = useOrg();

  if (loading) return <div className="dash"><p>Loading...</p></div>;
  if (orgs.length === 0) return <div className="dash"><CreateOrganization /></div>;

  return (
    <div className="dash">
      <Sidebar />
      <div className="dash-main">
        <Topbar />
        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
const DashboardLayout = () => (
  <OrgProvider>
    <DashboardShell />
  </OrgProvider>
);

export default DashboardLayout;