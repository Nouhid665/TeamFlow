const mongoose = require("mongoose")

const invitationSchema = new mongoose.Schema({
    organization:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "organization",
        required: true
    },
    email:{
        type:String,
        required: true,
        trim: true,
        lowercase: true,
    },
    role:{
        type: "String",
        enum: ["admin", "member"],
        default: "member"
    },
    tokenHash:{
        type: String,
        required: true,
        unique: true
    },
    invitedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    status:{
        type: String,
        enum: ["pending", "accepted", "revoked"],
        default: "pending"
    },
    expiresAt:{
        type: Date,
        required: true
    },
    acceptedBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }
},{
    timestamps: true
})
// only one PENDING invite per email per org (old accepted/revoked ones don't block a new invite)
invitationSchema.index(
  { organization: 1, email: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
)

const invitationModel = mongoose.model("invitation", invitationSchema)
module.exports = invitationModel