import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import {useOrg} from "../../organization/hooks/useOrg"

const Topbar = () => {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();
  const { orgs, activeOrg, switchOrg } = useOrg()

  const onLogout = async () => {
    const ok = await handleLogout();
    if (ok) navigate("/login", { replace: true });
  };
  console.log(orgs, activeOrg)
  return (
    <header className="dash-topbar">
      <select
        className="org-switcher"
        value={activeOrg?._id ?? ""}
        onChange={(e) => switchOrg(e.target.value)}
      >
        {orgs.map(({ organization }) => (
          <option key={organization._id} value={organization._id}>
            {organization.name}
          </option>
        ))}
      </select>

      <span className="dash-user">{user?.username}</span>
      <button className="btn btn-light" onClick={onLogout}>Logout</button>
    </header>
  );
};

export default Topbar;