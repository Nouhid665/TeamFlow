const organizationModel = require("../models/organization.model")
const membershipModel = require("../models/membership.model")

async function createOrganizationController(req, res){
    const {name} = req.body

    if(!name || !name.trim()){//name.trim() stops a name made only of spaces.
        return res.status(400).json({
            message: "Organization name is required"
        })
    }
    //if name is given, create organization     
    const userId = req.user.id
    let organization
    
    try{
        organization = await organizationModel.create({name, createdBy: userId})
        //under the org create a membership 
        await membershipModel.create({
            user: userId,
            organization: organization._id,
            role: "owner",
        })
        return res.status(201).json({ organization, role: "owner" })
    }
    catch (err) {
        // if the membership write failed, don't leave an orphan org behind
        if (organization) {
            await organizationModel.findByIdAndDelete(organization._id)
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }

        console.error(err)
        return res.status(500).json({ message: "Could not create organization" })
    }
}
async function getMyOrganizations(req, res){
    try{
        const memberships = await membershipModel
            .find({user: req.user.id})
            .populate("organization")
            .sort({createdAt:1})
        
        const result = memberships
            .filter((m) => m.organization)//skip if organization was ever deleted
            .map((m)=>({organization: m.organization, role: m.role}))
        return res.status(200).json({ organizations: result })
    }
    catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch organizations" })
    }
}
async function getOrganization(req, res){
    try{
        const organization = await organizationModel.findById(req.orgId)

        if(!organization){
            return res.status(404).json({
                message: "Organization not found"
            })
        }
        //if found
        return res.status(200).json({
            organization,
            role: req.membership.role,
        })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch organization" })
    }
}
async function updateOrganization(req, res) {
    const { name } = req.body//fetch the org name from frontend

    if (!name || !name.trim()) {
        return res.status(400).json({ message: "Organization name is required" })
    }

    try {
        //find and update the org name
        const organization = await organizationModel.findByIdAndUpdate(
            req.orgId,
            { name },
            //	new: true Return the updated document instead of the old document.
            //runValidators: true 	Run Mongoose schema validations during the update.
            { new: true, runValidators: true }
        )

        if (!organization) {
            return res.status(404).json({ message: "Organization not found" })
        }

        return res.status(200).json({ organization })
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not update organization" })
    }
}
module.exports = {
    createOrganizationController,
    getMyOrganizations,
    getOrganization,
    updateOrganization
}