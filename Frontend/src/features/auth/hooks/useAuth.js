/** CUSTOM HOOK
 * keep all authentication-related logic in one place 
 *  so that components like Register.jsx, Login.jsx, and Navbar.jsx
 *      don't need to manage that logic themselves.
 */
//Hooks layer manages the state and api layer

import { useContext } from "react";
import { authContext } from "../auth.context";
import {login, register, logout, getMe} from "../../../api/auth.api"

export const useAuth = ()=>{
    const context = useContext(authContext)
    const {user, setUser, loading, setLoading} = context

    const  handleLogin = async ({email, password})=>{
        
        try{
            const data = await login({email, password})
            setUser(data.user)
            return true
        }catch(err){
            console.log(err)
            return false
        }
        
    }

    const handleRegister = async ({username, email, password}) =>{
    
        try{
            const data = await register({username, email, password})
            setUser(data.user)
            return true
        }catch(err){
            console.log(err)
            return false 
        }
    }

    const handleLogout = async () =>{
        
        try{
            const data = await logout()
            setUser(null)
            return true
        }catch(err){
            console.log(err)
            return false 
        }
        
    }
    return {user, loading, handleRegister, handleLogin, handleLogout}
}