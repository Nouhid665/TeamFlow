const mongoose = require("mongoose")
const membershipModel = require("../models/membership.model")

//get the total number of members in an org. so we can applied changes to them
async function listMembers(req, res){
    try{
        //fetch the member from DB
        const memberships = await membershipModel
            .find({organization: req.orgId})//find only whose orgId is matching
            .populate("user", "username email")//fetch the details not password
            .sort({ createdAt: 1 })

        //arranges members in clean formate so easy to use from frontend
        const members = memberships
            .filter((m) => m.user) // skip if a user was ever deleted
            .map((m) => ({
                id: m._id,          // membership id, used in the URLs below
                userId: m.user._id,
                username: m.user.username,
                email: m.user.email,
                role: m.role,
                joinedAt: m.createdAt,
        }))
        return res.status(200).json({ members })
    }catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch members" })
    }
}
async function changeMemberRole(req, res){

    const { memberId } = req.params
    const {role} = req.body
    if (!["admin", "member"].includes(role)) {
        return res.status(400).json({ message: "Role must be 'admin' or 'member'" })
    }
    
    if (!mongoose.isValidObjectId(memberId)) {
        return res.status(404).json({ message: "Member not found" })
    }
    try {
        // scoped by req.orgId so a memberId from another org can never match (prevents IDOR)
        const target = await membershipModel.findOne({
            _id: memberId,
            organization: req.orgId,
        })

        if (!target) {
            return res.status(404).json({ message: "Member not found" })
        }

        if (target.role === "owner") {
            return res.status(403).json({ message: "The owner's role can't be changed" })
        }

        target.role = role
        await target.save()

        return res.status(200).json({
            member: { id: target._id, userId: target.user, role: target.role },
        })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not change role" })
    }
}
async function removeMember(req, res) {
    const { memberId } = req.params

    if (!mongoose.isValidObjectId(memberId)) {
        return res.status(404).json({ message: "Member not found" })
    }

    try {
        const target = await membershipModel.findOne({
            _id: memberId,
            organization: req.orgId,
        })

        if (!target) {
            return res.status(404).json({ message: "Member not found" })
        }

        // the owner can never be removed
        if (target.role === "owner") {
            return res.status(403).json({ message: "The owner can't be removed" })
        }

        // admins can remove plain members only; removing an admin is owner-only
        if (req.membership.role === "admin" && target.role === "admin") {
            return res.status(403).json({ message: "Only the owner can remove an admin" })
        }

        await target.deleteOne()

        return res.status(200).json({ message: "Member removed" })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not remove member" })
    }
}
module.exports = {
    listMembers,
    changeMemberRole,
    removeMember
}