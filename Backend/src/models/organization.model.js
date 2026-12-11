const mongoose = require("mongoose")

const organizationSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim:true,
        minLength: 3,
        maxLength: 60
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    }
},{
    timestamps: true
})
const organizationModel = mongoose.model("organization", organizationSchema)

module.exports = organizationModel