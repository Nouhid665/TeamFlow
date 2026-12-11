const mongoose = require('mongoose')

const membershipSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "user"
    },
    organization: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "organization", 
        required: true
    },
    role: {
        type: String,
        enum: ["owner", "admin", "member"],
        default: "member"
    }
},{
    timestamps: true
})
// a user can belong to an org only once (enforced by the database)
membershipSchema.index({ user: 1, organization: 1 }, { unique: true })
// fast "list members of this org"
membershipSchema.index({ organization: 1 })

const membershipModel = mongoose.model("membership", membershipSchema)
module.exports = membershipModel