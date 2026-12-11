//a new user has no organization, so nothing in the dashboard can work for them
//so dashboard will show this to create a org first

import { useState } from "react";
import { useOrg } from "../hooks/useOrg";

const CreateOrganization =() =>{
    const {handleCreateOrg} = useOrg()
    const [name, setName] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const onSubmit = async (e) =>{
        e.preventDefault()
        if(!name.trim()) 
            return  setError("Organization name is required")
        setSubmitting(true)
        setError("")

        const ok = await handleCreateOrg({name})
        if(!ok){
            setError("Could not create organization. Try again")
            setSubmitting(false)
        }
    }
     return (
        <div className="create-org">
            <form className="card" onSubmit={onSubmit}>
                <h1 className="page-title">Create your organization</h1>
                <p className="page-subtitle">
                An organization is your team's workspace. Projects, tasks and documents live inside it.
                </p>
                <input
                type="text"
                placeholder="e.g. Alpha Dev Team"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                />
                {error && <p className="form-error">{error}</p>}
                <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Creating..." : "Create organization"}
                </button>
            </form>
        </div>
  );
};

export default CreateOrganization;
