import { useState, useEffect } from "react";
import { useOrg } from "./useOrg";
import { getProject } from "../../../api/project.api";
import { listTasks, createTask, updateTask, deleteTask, addDependency, removeDependency } from "../../../api/task.api";

export const useTasks = (projectId, filters) => {
  const { activeOrg } = useOrg();
  const orgId = activeOrg?._id;
  const { status, priority, q } = filters;

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // load the project once per org/project
  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;
    setProject(null);

    const load = async () => {
      try {
        const data = await getProject(orgId, projectId);
        if (!cancelled) setProject(data.project);
      } catch (err) {
        if (!cancelled) setError("Project not found in this organization");
      }
    };
    load();

    return () => { cancelled = true; };
  }, [orgId, projectId]);

  // load tasks whenever the filters change
  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await listTasks(orgId, projectId, { status, priority, q });
        if (!cancelled) setTasks(data.tasks);
      } catch (err) {
        if (!cancelled) setError("Could not load tasks");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();

    return () => { cancelled = true; };
  }, [orgId, projectId, status, priority, q, reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  // helper function which are gonna use in every func. when needed
  const run = async (fn, fallback) => {
    try {
      await fn();
      refresh();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.response?.data?.message || fallback };
    }
  };

  const handleCreate = (values) =>
    run(() => createTask(orgId, projectId, values), "Could not create task");
  const handleUpdate = (taskId, updates) =>
    run(() => updateTask(orgId, projectId, taskId, updates), "Could not update task");
  const handleDelete = (taskId) =>
    run(() => deleteTask(orgId, projectId, taskId), "Could not delete task");
  const handleAddDep = (taskId, depId) =>
    run(() => addDependency(orgId, projectId, taskId, depId), "Could not add dependency");
  const handleRemoveDep = (taskId, depId) =>
    run(() => removeDependency(orgId, projectId, taskId, depId), "Could not remove dependency");

  return { project, tasks, loading, error, handleCreate, handleUpdate, handleDelete, handleAddDep, handleRemoveDep };
};