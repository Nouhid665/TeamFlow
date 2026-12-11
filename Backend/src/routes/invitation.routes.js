const express = require("express")
const {authUser} = require("../middlewares/auth.middleware")
const {acceptInvitation} = require("../controllers/invitation.controller")

const router = express.Router()

/**POST/api/invitations
 * Accept the invitaion
 */
router.post("/accept", authUser, acceptInvitation)

module.exports = router