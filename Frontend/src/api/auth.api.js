//It is responsible for communicating with your backend API using the axiosClient.js.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export async function register({username, email, password}){
    try{
        //send the respnse to backend using POST
        const response = await axios.post(

            //First argument: Where to send the request
            `${API_URL}/api/auth/register`, //the backend API

            //Second argument: What data to send
            {username, email, password},

            //Third argument: Axios configuration
            { withCredentials: true }
        )
        return response.data
    }catch(err){
        console.log(err);
        throw err
    }
}
export async function login({ email, password }) {
    try {
        const response = await axios.post(
            `${API_URL}/api/auth/login`,
            { email, password },
            { withCredentials: true }
        );
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}
export async function logout() {
    try {
        const response = await axios.get(
            `${API_URL}/api/auth/logout`,
            { withCredentials: true }
        );
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}
export async function getMe() {
    try {
        const response = await axios.get(
            `${API_URL}/api/auth/getme`,
            { withCredentials: true }
        );
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

