const express = require('express')
const authRouter = require("./routes/auth.routes")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const organizationRoutes = require("./routes/organization.routes")
const invitationRoutes = require("./routes/invitation.routes")


const app = express()

//middleware
app.use(express.json())
app.use(cookieParser())
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))

//Routes
app.use("/api/auth", authRouter) 
app.use("/api/organizations", organizationRoutes)
app.use("/api/invitations", invitationRoutes)

module.exports = app