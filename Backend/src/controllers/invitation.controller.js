const mongoose = require("mongoose")
const invitationModel = require("../models/invitation.model")
const membershipModel = require("../models/membership.model")
const userModel = require("../models/user.model")
const {generateToken, hashToken} = require("../utils/token")

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000 //7days

//create a invivation 
async function createInvitation(req, res){
    const email = req.body.email?.trim().toLowerCase()
    const role = req.body.role || "member"
    if (!email) {
        return res.status(400).json({ message: "Email is required" })
    }

    if (!["admin", "member"].includes(role)) {
        return res.status(400).json({ message: "Role must be 'admin' or 'member'" })
    }
    if (req.membership.role === "admin" && role === "admin") {
        return res.status(403).json({ message: "Only the owner can invite admins" })
    }
    try{
        //chck if the person is already in the org
        const existingUser = await userModel.findOne({email})//find the email in the user collection
        //check does they belong to the org or not 
        if(existingUser){
            const alreadyMember = await membershipModel.findOne({
                user: existingUser._id,
                organization: req.orgId
            })
            if(alreadyMember){
                return res.status(409).json({
                    message: "This user is already a member"
                })
            }
        }   
        await invitationModel.updateMany(
            { organization: req.orgId, email, status: "pending", expiresAt: { $lte: new Date() } },
            { status: "revoked" }
            )
        //if user does not exist generate the token
        const {token, tokenHash} = generateToken()
        
        const invitation = await invitationModel.create({
            organization: req.orgId,
            email,
            role,
            tokenHash,
            invitedBy: req.user.id,
            expiresAt: new Date(Date.now() + INVITE_TTL_MS)
        })
        return res.status(201).json({
            invitation: {
                id: invitation._id,
                email: invitation.email,
                role: invitation.role,
                expiresAt: invitation.expiresAt,
            },
            // the raw token is shown ONCE; only its hash is stored
            inviteLink: `${process.env.FRONTEND_URL}/invite/${token}`,
        })

    }
    catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "A pending invitation already exists for this email" })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not create invitation" })
    }
}

//Shows pending invites so the admin can see who hasn't joined
async function listInvitations(req, res){
    try{
        const invitations = await invitationModel
            .find({organization: req.orgId, status: "pending"})//fetch only the orgId is matched to org
            .select("-tokenHash")//fetch all field except token
            .sort({createdAt: -1})//sorts the invitations according to their creation date
        return res.status(200).json({invitations})
    }catch(err){
        console.error(err)
        return res.status(500).json({
            message: "could not fetch the invitation"
        })
    }
}

//Cancels an invite before it's used (wrong email, changed mind)
async function revokeInvitation(req, res){
    const {invitationId} = req.params

    //invitationId does not match
    if(!mongoose.isValidObjectId(invitationId)){
        return res.status(404).json({
            message: "Invitation not found"
        })
    }

    try{
        //findOneAndUpdate cz we need to keep record for revoke invitations too
        const invitation = await invitationModel.findOneAndUpdate(
            {
                _id: invitationId,
                organization: req.orgId,
                status: "pending"
            },
            { status: "revoked" },
            { returnDocument: "after" }
        )
        if (!invitation) {
            return res.status(404).json({ message: "Invitation not found" })
        }
        return res.status(200).json({
            message:"Invitation revoked"
        })
    }catch(err){
        console.error(err)
        return res.status(500).json({message: "could not revoke the invitation"})
    }
}

//Turns a valid token into a real membership
async function acceptInvitation(req, res){
    const {token} = req.body
    
    if (!token || typeof token !== "string") {
        return res.status(400).json({ message: "Invitation token is required" })
    }
    
    try{
        // req.user only has id + username, so load the user to get the email
        const user = await userModel.findById(req.user.id)
        if (!user) {
            return res.status(401).json({ message: "User not found" })
        }
        const tokenHash = hashToken(token)

        //update this 
        const invitation = await invitationModel.findOneAndUpdate(
            {
                tokenHash,
                status: "pending",
                expiresAt: { $gt: new Date() },
                email: user.email,
            },
            //change only this two field after the accept ..
            { status: "accepted", acceptedBy: user._id },
            { new: true }
        )
        if(!invitation){
            return res.status(404).json({
                message: "Invitation is invalid or expire"
            })
        }
        //create the member from the data 
        try {
            await membershipModel.create({
                user: user._id,
                organization: invitation.organization,
                role: invitation.role,
            })
        }
        catch (err) {
            if (err.code === 11000) {
                return res.status(409).json({ message: "You are already a member of this organization" })
            }
            // something else broke: give the invite back so it isn't wasted
            await invitationModel.updateOne(
                { _id: invitation._id },
                { status: "pending", $unset: { acceptedBy: 1 } }
            )
            throw err
        }
        return res.status(200).json({
            organization: invitation.organization,
            role: invitation.role})
    }
    catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not accept invitation" })
    }
}

module.exports = { createInvitation, listInvitations, revokeInvitation, acceptInvitation }