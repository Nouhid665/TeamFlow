import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const base = (orgId, projectId) =>
    `${API_URL}/api/organizations/${orgId}/projects/${projectId}/tasks`;

export async function listTasks(orgId, projectId, { status, priority, q } = {}) {
    try {
        // send only the filters that have a value
        const params = {};
        if (status) params.status = status;
        if (priority) params.priority = priority;
        if (q) params.q = q;

        const response = await axios.get(base(orgId, projectId), {
            params,
            withCredentials: true,
        })
        return response.data // { tasks: [...] }
    } catch (err) {
        console.log(err);
        throw err
    }
}

export async function createTask(orgId, projectId, values) {
    try {
        const response = await axios.post(base(orgId, projectId), values, { withCredentials: true })
        return response.data // { task }
    } catch (err) {
        console.log(err);
        throw err
    }
}

export async function updateTask(orgId, projectId, taskId, updates) {
    try {
        const response = await axios.patch(`${base(orgId, projectId)}/${taskId}`, updates, { withCredentials: true })
        return response.data // { task }
    } catch (err) {
        console.log(err);
        throw err
    }
}

export async function deleteTask(orgId, projectId, taskId) {
    try {
        const response = await axios.delete(`${base(orgId, projectId)}/${taskId}`, { withCredentials: true })
        return response.data
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function addDependency(orgId, projectId, taskId, dependsOn) {
    try {
        const response = await axios.post(
            `${base(orgId, projectId)}/${taskId}/dependencies`,
            { dependsOn },
            { withCredentials: true }
        )
        return response.data // { task }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function removeDependency(orgId, projectId, taskId, depId) {
    try {
        const response = await axios.delete(
            `${base(orgId, projectId)}/${taskId}/dependencies/${depId}`,
            { withCredentials: true }
        )
        return response.data // { task }
    } catch (err) {
        console.log(err);
        throw err
    }
}