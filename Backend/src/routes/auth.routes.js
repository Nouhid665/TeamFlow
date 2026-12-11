const express = require("express")
const authController = require("../controllers/auth.controller")
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware")


/**
 * POST/api/auth/register
 * use for register of the new user
 */
router.post("/register", authController.userRegister)

/**POST/api/auth/login
 * user to login the user
 */
router.post("/login", authController.userLogin)

/**
 * GET/api/auth/logout
 * user logout 
 */
router.get("/logout", authController.userLogout)

/**
 * GET/api/auth/getme
 * give the current logged in user
 */
router.get("/getme", authMiddleware.authUser, authController.userGetme)


module.exports = router