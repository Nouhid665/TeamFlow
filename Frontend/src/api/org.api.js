// communicate the organization api of backend

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL

export async function createOrganization({name}){
    try{
        const response = await axios.post(
            `${API_URL}/api/organizations/`,
            {name},
            { withCredentials: true }
        )
        return response.data
    }catch(err){
        console.log(err);
        throw err
    }
}
export async function getMyOrganizations(){
    try{
        const response = await axios.get(
            `${API_URL}/api/organizations`,
            {withCredentials: true}
        )
        return response.data
    } catch (err) {
        console.log(err);
        throw err;
    }
}
export async function getMembers(orgId) {
    try {
        const response = await axios.get(
            `${API_URL}/api/organizations/${orgId}/members`,
            { withCredentials: true }
        )
        return response.data // { members: [...] }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function changeMemberRole(orgId, memberId, role) {
    try {
        const response = await axios.patch(
            `${API_URL}/api/organizations/${orgId}/members/${memberId}`,
            { role },
            { withCredentials: true }
        )
        return response.data
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function removeMember(orgId, memberId) {
    try {
        const response = await axios.delete(
            `${API_URL}/api/organizations/${orgId}/members/${memberId}`,
            { withCredentials: true }
        )
        return response.data
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function createInvitation(orgId, { email, role }) {
    try {
        const response = await axios.post(
            `${API_URL}/api/organizations/${orgId}/invitations`,
            { email, role },
            { withCredentials: true }
        )
        return response.data // { invitation, inviteLink }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function getInvitations(orgId) {
    try {
        const response = await axios.get(
            `${API_URL}/api/organizations/${orgId}/invitations`,
            { withCredentials: true }
        )
        return response.data // { invitations: [...] }
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function revokeInvitation(orgId, invitationId) {
    try {
        const response = await axios.delete(
            `${API_URL}/api/organizations/${orgId}/invitations/${invitationId}`,
            { withCredentials: true }
        )
        return response.data
    } catch (err) {
        console.log(err);
        throw err
    }
}
export async function acceptInvitation(token) {
    try {
        const response = await axios.post(
            `${API_URL}/api/invitations/accept`,
            { token },
            { withCredentials: true }
        )
        return response.data // { organization, role }
    } catch (err) {
        console.log(err);
        throw err
    }
}