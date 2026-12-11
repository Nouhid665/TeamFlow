/**
 * CUSTOM HOOK
 */
import { useState, useEffect } from "react";
import { useOrg } from "./useOrg";
import{createInvitation, getInvitations, revokeInvitation} from "../../../api/org.api"

export const useInvitation =()=>{
    const { activeOrg, activeRole } = useOrg();
    const orgId = activeOrg?._id;
    const canManage = activeRole === "owner" || activeRole === "admin";

    const [invitations, setInvitations] = useState([]);
    const [inviteLink, setInviteLink] = useState("");
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    //Clears the old invitation link when organization changes.
    useEffect(() => {
        setInviteLink("");
    }, [orgId]);

    useEffect(() => {
      if(!orgId || !canManage) return 
      let cancelled = false

      const load = async () =>{
        try{
            const data = await getInvitations(orgId)//fetch the invitation using orgId
            if(!cancelled) setInvitations(data.invitations)//set the new invitation
        }catch(err){
            if(!cancelled) setError("Could not load Invitations")
        }
      }
      load()
      return () => { cancelled = true; };
    }, [orgId, canManage, reloadKey]);

    const refresh = () => setReloadKey((k) => k + 1);

    const handleInvite = async ({ email, role }) => {
    setError("");

    try {
        //create a invitation
      const data = await createInvitation(orgId, { email, role });
      setInviteLink(data.inviteLink);
      refresh();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Could not create invitation");
      return false;
    }
  };

  const handleRevoke = async (invitationId) => {
    setError("");
    try {
      await revokeInvitation(orgId, invitationId);
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || "Could not revoke invitation");
    }
  };

  return { invitations, inviteLink, error, canManage, handleInvite, handleRevoke };
}
