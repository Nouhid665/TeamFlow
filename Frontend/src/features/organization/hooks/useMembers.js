/**
 * Custom hook for the member 
 * fetch the members of the currently selected organization
 * when ever a org changes from the topbar the useMember hook detect that change and 
 *   show all the members of the selected org
 */
import { useState, useEffect } from "react";
import { useOrg } from "./useOrg";
import { getMembers, changeMemberRole, removeMember } from "../../../api/org.api";

export const useMembers = () =>{
    const { activeOrg } = useOrg()
    const orgId = activeOrg?._id

    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [reloadKey, setReloadKey] = useState(0)
    const [actionError, setActionError] = useState("");
   
    //Detects new orgId using useEffect
    useEffect(() => {
      if(!orgId) return 
      let cancelled = false

      const load = async()=>{
        setLoading(true)
        setError("")

        try{
            const data = await getMembers(orgId)
            if (!cancelled) setMembers(data.members)
        }catch(err){
            if (!cancelled) setError("Could not load members")
        }
        finally{
            if (!cancelled) setLoading(false)
        }
      }
      load()

      return () => {cancelled = true}
    }, [orgId, reloadKey])
    const refresh = () => setReloadKey((k) => k + 1)
    
    const handleChangeRole = async (memberId, role)=>{
        setActionError("")
        try{
            await changeMemberRole (orgId, memberId, role)
            refresh()
        }catch(err){
            setActionError(err.response?.data?.message || "Could  not change the role")
        }

    }
    const handleRemove = async (memberId) => {
        setActionError("");
        try {
            await removeMember(orgId, memberId);
            refresh();
        } catch (err) {
            setActionError(err.response?.data?.message || "Could not remove member");
        }
    };

    return { members, loading, error, actionError, handleChangeRole, handleRemove, refresh}
}
