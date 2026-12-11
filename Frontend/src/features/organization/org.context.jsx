/**
 * Context lets you share information (state/data)between multiple components
 * or files without passing props manually through every intermediate component
 *  
 */
import { createContext, useState, useEffect } from "react"
import { getMyOrganizations } from "../../api/org.api"

//create context
export const orgContext = createContext()

export const OrgProvider = ({children})=>{
    const [orgs, setOrgs] = useState([])

    //Stores the ID of the organization currently selected by the user.
    const [activeOrgId, setActiveOrgId] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      const load = async ()=>{
        try{
            const data = await getMyOrganizations()
            setOrgs(data.organizations)//update react state with the data received from the backend.

            const saved = localStorage.getItem("activeOrgId")
            
            //checks whether at least one element satisfies a condition.
            const stillMember = data.organizations.some(
                (o) => o.organization._id === saved
            )
            setActiveOrgId(
                stillMember ? saved : data.organizations[0]?.organization._id ?? null
            );
        }catch(err){
            console.log(err);
        }finally{
            setLoading(false)
        }
      }
      load();
    }, [])
    return (
        <orgContext.Provider
            value={{ orgs, setOrgs, activeOrgId, setActiveOrgId, loading }}
        >
            {children}
        </orgContext.Provider>
  );
    
}