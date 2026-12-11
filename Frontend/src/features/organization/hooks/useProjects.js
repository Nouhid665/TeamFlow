/**
 * Custom hook 
 * which shares the data about a project so other files can access it 
 */
import { useState, useEffect } from "react";
import { useOrg } from "./useOrg";
import { listProjects, createProject, updateProject } from "../../../api/project.api";

export const useProjects = (showArchived = false) => {
  const { activeOrg } = useOrg();
  const orgId = activeOrg?._id;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false; // ignore stale responses after an org or filter switch

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await listProjects(orgId, showArchived ? "archived" : undefined);
        if (!cancelled) setProjects(data.projects);
      } catch (err) {
        if (!cancelled) setError("Could not load projects");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();

    return () => { cancelled = true; };
  }, [orgId, showArchived, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const handleCreate = async (values) => {
    try {
      await createProject(orgId, values);
      refresh();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Could not create project" };
    }
  };

  const handleUpdate = async (projectId, updates) => {
    try {
      await updateProject(orgId, projectId, updates);
      refresh();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || "Could not update project" };
    }
  };

  return { projects, loading, error, handleCreate, handleUpdate };
};