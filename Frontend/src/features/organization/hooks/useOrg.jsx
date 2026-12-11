/**
 * CUSTOM HOOK
 * keep all the organization related issue in one place
 */

import { useContext } from "react";
import { orgContext } from "../org.context";
import { createOrganization } from "../../../api/org.api";

export const useOrg = () => {
  const { orgs, setOrgs, activeOrgId, setActiveOrgId, loading } =
    useContext(orgContext);

  const activeEntry = orgs.find((o) => o.organization._id === activeOrgId);
  const activeOrg = activeEntry?.organization ?? null;
  const activeRole = activeEntry?.role ?? null;

  const switchOrg = (id) => {
    setActiveOrgId(id);
    localStorage.setItem("activeOrgId", id);
  };

  const handleCreateOrg = async ({ name }) => {
    try {
      const data = await createOrganization({ name });
      setOrgs((prev) => [...prev, { organization: data.organization, role: data.role }]);
      switchOrg(data.organization._id);
      return true;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  return { orgs, activeOrg, activeRole, loading, switchOrg, handleCreateOrg };
};