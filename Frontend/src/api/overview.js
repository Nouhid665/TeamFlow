import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export async function getOverview(orgId) {
    try {
        const response = await axios.get(
            `${API_URL}/api/organizations/${orgId}/overview`,
            { withCredentials: true }
        )
        return response.data
    } catch (err) {
        console.log(err);
        throw err
    }
}