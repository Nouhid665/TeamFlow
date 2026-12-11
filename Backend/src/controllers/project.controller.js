const mongoose = require("mongoose")
const projectModel = require("../models/project.model")

async function createProject(req, res){
    const { name, description, deadline } = req.body

    if(!name || !name.trim()){
        return res.status(400).json({message: "Project name is required"})
    }
    //create a project
    try{
        const project = await projectModel.create({
            organization: req.orgId,
            name,
            description,
            deadline,
            createdBy: req.user.id
        })
        return res.status(201).json({ project })
    }catch(err){
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not create project" })
    }
}
//Fetch all projects belonging to the user's organization.
const VALID_STATUSES = ["planning", "active", "on_hold", "completed", "archived"]
async function listProjects(req, res) {
    try {
        const filter = { organization: req.orgId }

        // valid ?status= shows that status; otherwise hide archived by default
        if (VALID_STATUSES.includes(req.query.status)) {
            filter.status = req.query.status
        } else {
            filter.status = { $ne: "archived" }//if status is not equal to archived
        }

        const projects = await projectModel.find(filter).sort({ createdAt: -1 })

        return res.status(200).json({ projects })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch projects" })
    }
}
//Fetch details of one particular project using its ID
async function getProject(req, res) {
    const { projectId } = req.params

    if (!mongoose.isValidObjectId(projectId)) {
        return res.status(404).json({ message: "Project not found" })
    }

    try {
        // scoped by req.orgId: a project from another org can never match (prevents IDOR)
        const project = await projectModel.findOne({
            _id: projectId,
            organization: req.orgId,
        })

        if (!project) {
            return res.status(404).json({ message: "Project not found" })
        }

        return res.status(200).json({ project })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not fetch project" })
    }
}
//Update existing project details
async function updateProject(req, res) {
    const { projectId } = req.params

    if (!mongoose.isValidObjectId(projectId)) {
        return res.status(404).json({ message: "Project not found" })
    }

    const { name, description, status, deadline } = req.body
    const updates = {}

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({ message: "Project name can't be blank" })
        }
        updates.name = name
    }

    if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({ message: "Invalid status" })
        }
        updates.status = status
    }

    if (description !== undefined) updates.description = description
    if (deadline !== undefined) updates.deadline = deadline

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "Nothing to update" })
    }

    try {
        const project = await projectModel.findOneAndUpdate(
            { _id: projectId, organization: req.orgId },
            updates,
            { new: true, runValidators: true }
        )

        if (!project) {
            return res.status(404).json({ message: "Project not found" })
        }

        return res.status(200).json({ project })
    } catch (err) {
        if (err.name === "ValidationError" || err.name === "CastError") {
            return res.status(400).json({ message: err.message })
        }
        console.error(err)
        return res.status(500).json({ message: "Could not update project" })
    }
}
module.exports = {
    createProject,
    listProjects,
    getProject,
    updateProject
}