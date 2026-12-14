import { useState, useEffect } from "react";
import { useOrg } from "./useOrg";
import { getOverview } from "../../../api/overview";

export const useOverview = () => {
  const { activeOrg } = useOrg();
  const orgId = activeOrg?._id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false; // ignore a stale response after an org switch
    setLoading(true);
    setError("");
    setData(null);

    const load = async () => {
      try {
        const res = await getOverview(orgId);
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError("Could not load overview");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();

    return () => { cancelled = true; };
  }, [orgId]);

  return { data, loading, error };
};