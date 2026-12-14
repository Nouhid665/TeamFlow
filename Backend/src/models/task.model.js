// models/task.model.js
const mongoose = require("mongoose")

const taskSchema = new mongoose.Schema(
  {
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "organization", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "project", required: true },
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"],
      default: "TODO",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM",
    },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    deadline: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    dependsOn: [{ type: mongoose.Schema.Types.ObjectId, ref: "task" }],
  },
  { timestamps: true }
)

//organize in accending order(1) helps in fast search
taskSchema.index({ organization: 1, project: 1, status: 1 })

taskSchema.index({ organization: 1, assignee: 1, status: 1 })
taskSchema.index({ dependsOn: 1 });

const taskModel = mongoose.model("task", taskSchema)
module.exports = taskModel