/**
 * Check that the logged in user actually a member of this organizationn
 * also provides the tenet isolation - one org details cant be access by other org
 * Does this member have permission to perform the requested action?
 */
const mongoose = require('mongoose')
const membershipModel = require("../models/membership.model")

//Checks whether the logged-in user belongs to the organization
async function requireOrgMember(req, res, next){
    const {orgId} = req.params //extact the id from request

    if (!mongoose.isValidObjectId(orgId)) {
        return res.status(404).json({ message: "Organization not found" })
    }

    // check does it belong to org
    try {
        const membership = await membershipModel.findOne({
            user: req.user.id,
            organization: orgId
        })
        if(!membership){
            return res.status(404).json({
                message: "Organization not found"
            })
        }
        //if organization found
        req.orgId = orgId
        req.membership = membership
        next()//Continue executing the next middleware.
    }
    catch(err){
        console.error(err)
        return res.status(500).json({
            message: "Could not verify the membership"
        })
    }
}
// whatever pass while calling the requireRole("owner") become allowedRoles
function requireRole(...allowedRoles){
    return (req, res, next) =>{
        //check that membership coming from  and the given role is allowed role or not
        if(!req.membership || !allowedRoles.includes(req.membership.role)){
            return res.status(403).json({
                message:"You do not have a permission to do this"
            })
        }
        next()
    }
}
module.exports = {requireOrgMember, requireRole}