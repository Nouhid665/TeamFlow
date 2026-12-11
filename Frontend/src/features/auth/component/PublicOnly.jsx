import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const PublicOnly = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />;
  return <Outlet />;
};

export default PublicOnly;