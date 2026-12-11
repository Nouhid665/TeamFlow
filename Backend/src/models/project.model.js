
const mongoose = require("mongoose")

const projectSchema = new mongoose.Schema(
  {
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "organization", required: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: ["planning", "active", "on_hold", "completed", "archived"],
      default: "active",
    },
    deadline: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true }
)

//"projects of this org, filtered by status, newest first"
projectSchema.index({ organization: 1, status: 1, createdAt: -1 })

const projectModel = mongoose.model("project", projectSchema)
module.exports = projectModel