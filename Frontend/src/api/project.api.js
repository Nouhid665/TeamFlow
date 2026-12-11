import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL

export async function createProject(orgId, { name, description, deadline }) {
    try {
        const response = await axios.post(
            `${API_URL}/api/organizations/${orgId}/projects`,
            { name, description, deadline },
            { withCredentials: true }
        )
        return response.data // { project }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function listProjects(orgId, status) {
    try {
        const response = await axios.get(
            `${API_URL}/api/organizations/${orgId}/projects`,
            { params: status ? { status } : {}, withCredentials: true }
        )
        return response.data // { projects: [...] }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function getProject(orgId, projectId) {
    try {
        const response = await axios.get(
            `${API_URL}/api/organizations/${orgId}/projects/${projectId}`,
            { withCredentials: true }
        )
        return response.data // { project }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function updateProject(orgId, projectId, updates) {
    try {
        const response = await axios.patch(
            `${API_URL}/api/organizations/${orgId}/projects/${projectId}`,
            updates,
            { withCredentials: true }
        )
        return response.data // { project }
    } catch (err) {
        console.log(err);
        throw err
    }
}