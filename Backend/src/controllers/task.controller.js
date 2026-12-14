const mongoose = require("mongoose")
const taskModel = require("../models/task.model")
const projectModel = require("../models/project.model")
const membershipModel = require("../models/membership.model")
const {wouldCreateCycle, getOpenPrerequisites} = require("../utils/dependencies")

const STATUSES = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"]

async function createTask(req, res) {
    const { projectId } = req.params
    const { title, description, priority, deadline, assignee } = req.body

    if (!mongoose.isValidObjectId(projectId)) {
        return res.status(404).json({ message: "Project not found" })
    }
    if (!title || typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "Task title is required" })
    }
    if (priority !== undefined && !PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority" })
    }

    try {
        // the project must belong to THIS org (prevents IDOR)
        const project = await projectModel.findOne({ _id: projectId, organization: req.orgId })
        if (!project) {
            return res.status(404).json({ message: "Project not found" })
        }
        if (project.status === "archived") {
            return res.status(400).json({ message: "Can't add tasks to an archived project" })
        }

        // the assignee must be a member of THIS org
        if (assignee) {
            if (!mongoose.isValidObjectId(assignee)) {
                return res.status(400).json({ message: "Invalid assignee" })
            }
            const isMember = await membershipModel.findOne({
                user: assignee,
                organization: req.orgId,
            })
            if (!isMember) {
                return res.status(400).json({ message: "Assignee must be a member of this organization" })
            }
        }

        const task = await taskModel.create({
            organization: req.orgId,
            project: project._id,
            title,
            description,
            priority,
            deadline,
            assignee: assignee || null,
            createdBy: req.user.id,
        })

        return res.status(201).json({ task })
    } catch (err) {
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not create task" })
    }
}
async function listTasks(req, res) {
    const { projectId } = req.params

    if (!mongoose.isValidObjectId(projectId)) {
        return res.status(404).json({ message: "Project not found" })
    }

    try {
        const filter = { organization: req.orgId, project: projectId }
        const { status, priority, assignee, q } = req.query

        if (STATUSES.includes(status)) filter.status = status
        if (PRIORITIES.includes(priority)) filter.priority = priority
        if (typeof assignee === "string" && mongoose.isValidObjectId(assignee)) {
            filter.assignee = assignee
        }

        if (typeof q === "string" && q.trim()) {
            // escape regex characters so user input is treated as plain text
            const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            filter.title = { $regex: escaped, $options: "i" }
        }

        const tasks = await taskModel.find(filter).sort({ createdAt: -1 }).lean()

        const prereqIds = [...new Set(tasks.flatMap((t) => (t.dependsOn || []).map(String)))]
        const open = prereqIds.length
            ? await taskModel
                  .find({ _id: { $in: prereqIds }, organization: req.orgId, status: { $ne: "DONE" } })
                  .select("title")
                  .lean()
            : []
        const openMap = new Map(open.map((t) => [String(t._id), t.title]))

        const result = tasks.map((t) => {
            const deps = t.dependsOn || []
            const blockedBy = deps
                .filter((id) => openMap.has(String(id)))
                .map((id) => ({ _id: id, title: openMap.get(String(id)) }))
            return { ...t, dependsOn: deps, blockedBy, isBlocked: blockedBy.length > 0 }
        })

        return res.status(200).json({ tasks: result })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch tasks" })
    }
}

async function getTask(req, res) {
    const { projectId, taskId } = req.params

    if (!mongoose.isValidObjectId(projectId) || !mongoose.isValidObjectId(taskId)) {
        return res.status(404).json({ message: "Task not found" })
    }

    try {
        // scoped by org AND project: a task from another project or org can never match
        const task = await taskModel.findOne({
            _id: taskId,
            project: projectId,
            organization: req.orgId,
        })

        if (!task) {
            return res.status(404).json({ message: "Task not found" })
        }

        return res.status(200).json({ task })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch task" })
    }
}

async function updateTask(req, res) {
    const { projectId, taskId } = req.params

    if (!mongoose.isValidObjectId(projectId) || !mongoose.isValidObjectId(taskId)) {
        return res.status(404).json({ message: "Task not found" })
    }

    try {
        const task = await taskModel.findOne({
            _id: taskId,
            project: projectId,
            organization: req.orgId,
        })

        if (!task) {
            return res.status(404).json({ message: "Task not found" })
        }

        // who is calling? (.toString() because ObjectIds can't be compared with ===)
        const isManager = ["owner", "admin"].includes(req.membership.role)
        const isCreator = task.createdBy.toString() === req.user.id
        const isAssignee = !!task.assignee && task.assignee.toString() === req.user.id

        const canEditStatus = isManager || isCreator || isAssignee
        console.log("User ID:", req.user.id)
        console.log("Membership role:", req.membership.role)
        console.log("Task creator:", task.createdBy.toString())
        console.log("Task assignee:", task.assignee?.toString())

        console.log("isManager:", isManager)
        console.log("isCreator:", isCreator)
        console.log("isAssignee:", isAssignee)
        const canEditDetails = isManager || isCreator

        const { title, description, priority, deadline, assignee, status } = req.body
        const updates = {}

        if (status !== undefined) {
            if (!canEditStatus) {
                return res.status(403).json({ message: "You can't change this task's status" })
            }
            if (!STATUSES.includes(status)) {
                return res.status(400).json({ message: "Invalid status" })
            }
            // Check whether prerequisite tasks are still open
            if (status !== "TODO") {
                const open = await getOpenPrerequisites(task)

                if (open.length > 0) {
                    return res.status(409).json({
                        message: `Blocked by: ${open.map((t) => t.title).join(", ")}`,
                    })
                }
            }
            updates.status = status
        }

        const touchesDetails = [title, description, priority, deadline, assignee].some(
            (v) => v !== undefined
        )
        if (touchesDetails && !canEditDetails) {
            return res.status(403).json({ message: "You can't edit this task" })
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({ message: "Task title can't be blank" })
            }
            updates.title = title
        }

        if (priority !== undefined) {
            if (!PRIORITIES.includes(priority)) {
                return res.status(400).json({ message: "Invalid priority" })
            }
            updates.priority = priority
        }

        if (description !== undefined) updates.description = description
        if (deadline !== undefined) updates.deadline = deadline

        if (assignee !== undefined) {
            if (assignee === null) {
                updates.assignee = null // unassign
            } else {
                if (!mongoose.isValidObjectId(assignee)) {
                    return res.status(400).json({ message: "Invalid assignee" })
                }
                const isMember = await membershipModel.findOne({
                    user: assignee,
                    organization: req.orgId,
                })
                if (!isMember) {
                    return res.status(400).json({ message: "Assignee must be a member of this organization" })
                }
                updates.assignee = assignee
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "Nothing to update" })
        }

        const updated = await taskModel.findOneAndUpdate(
            { _id: taskId, project: projectId, organization: req.orgId },
            updates,
            { new: true, runValidators: true }
        )

        return res.status(200).json({ task: updated })
    } catch (err) {
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not update task" })
    }
}

async function deleteTask(req, res) {
    const { projectId, taskId } = req.params

    if (!mongoose.isValidObjectId(projectId) || !mongoose.isValidObjectId(taskId)) {
        return res.status(404).json({ message: "Task not found" })
    }

    try {
        const task = await taskModel.findOne({
            _id: taskId,
            project: projectId,
            organization: req.orgId,
        })

        if (!task) {
            return res.status(404).json({ message: "Task not found" })
        }

        const isManager = ["owner", "admin"].includes(req.membership.role)
        const isCreator = task.createdBy.toString() === req.user.id

        if (!isManager && !isCreator) {
            return res.status(403).json({ message: "You can't delete this task" })
        }

        await task.deleteOne()

        //remove the deleted task from other tasks' dependsOn
        await taskModel.updateMany(
            { organization: req.orgId, dependsOn: task._id },
            { $pull: { dependsOn: task._id } }
        )

        return res.status(200).json({ message: "Task deleted" })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not delete task" })
    }
}
async function addDependency(req, res) {
    const { projectId, taskId } = req.params
    const { dependsOn } = req.body

    if (!mongoose.isValidObjectId(projectId) || !mongoose.isValidObjectId(taskId)) {
        return res.status(404).json({ message: "Task not found" })
    }
    if (typeof dependsOn !== "string" || !mongoose.isValidObjectId(dependsOn)) {
        return res.status(400).json({ message: "A valid prerequisite task id is required" })
    }
    if (dependsOn === taskId) {
        return res.status(400).json({ message: "A task can't depend on itself" })
    }

    try {
        const task = await taskModel.findOne({
            _id: taskId, project: projectId, organization: req.orgId,
        })
        if (!task) return res.status(404).json({ message: "Task not found" })

        const isManager = ["owner", "admin"].includes(req.membership.role)
        const isCreator = task.createdBy.toString() === req.user.id
        if (!isManager && !isCreator) {
            return res.status(403).json({ message: "You can't edit this task's dependencies" })
        }

        // the prerequisite must be in the same project AND org
        const prereq = await taskModel.findOne({
            _id: dependsOn, project: projectId, organization: req.orgId,
        })
        if (!prereq) {
            return res.status(400).json({ message: "Prerequisite must be a task in the same project" })
        }

        if (task.dependsOn.some((id) => id.toString() === dependsOn)) {
            return res.status(409).json({ message: "This dependency already exists" })
        }

        if (await wouldCreateCycle(req.orgId, projectId, taskId, dependsOn)) {
            return res.status(400).json({ message: "This would create a circular dependency" })
        }

        const updated = await taskModel.findOneAndUpdate(
            { _id: taskId, project: projectId, organization: req.orgId },
            { $addToSet: { dependsOn } },
            { new: true }
        )
        return res.status(200).json({ task: updated })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not add dependency" })
    }
}
async function removeDependency(req, res) {
    const { projectId, taskId, depId } = req.params

    if (
        !mongoose.isValidObjectId(projectId) ||
        !mongoose.isValidObjectId(taskId) ||
        !mongoose.isValidObjectId(depId)
    ) {
        return res.status(404).json({ message: "Task not found" })
    }

    try {
        // scoped by org AND project: a task from another project or org never matches
        const task = await taskModel.findOne({
            _id: taskId,
            project: projectId,
            organization: req.orgId,
        })

        if (!task) {
            return res.status(404).json({ message: "Task not found" })
        }

        // same rule as editing details: manager or creator
        const isManager = ["owner", "admin"].includes(req.membership.role)
        const isCreator = task.createdBy.toString() === req.user.id

        if (!isManager && !isCreator) {
            return res.status(403).json({ message: "You can't edit this task's dependencies" })
        }

        const updated = await taskModel.findOneAndUpdate(
            { _id: taskId, project: projectId, organization: req.orgId },
            { $pull: { dependsOn: depId } },
            { new: true }
        )

        return res.status(200).json({ task: updated })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not remove dependency" })
    }
}

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask,addDependency, removeDependency }