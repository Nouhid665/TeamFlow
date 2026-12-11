/**
 * Context lets you share information (state/data)between multiple components
 * or files without passing props manually through every intermediate component
 *  
 */
import {createContext, useState, useEffect} from "react";
import { getMe } from "../../api/auth.api";

//create context 
export const authContext = createContext()

export const AuthProvider = ({children})=>{
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    useEffect(()=>{
        const getAndSetUser = async()=>{
            try{
                const data = await getMe()//call the function from the backend
                setUser(data.user)//store that user in the setUser
            }catch(err){}finally{
                setLoading(false)
            }
        }
        getAndSetUser()
    }, [])

    //shares your authentication state with all the components wrapped inside it.
    /**
     * user → Current logged-in user.
        setUser → Function to update user.
        loading → Authentication loading status.
        setLoading → Function to update loading status.
     */
    return (
        <authContext.Provider value={{user, setUser, loading, setLoading}}>
            {children}
        </authContext.Provider>
    )
}