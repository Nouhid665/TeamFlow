const mongoose = require("mongoose")
const taskModel = require("../models/task.model")
const projectModel = require("../models/project.model")

const count = (arr) => arr[0]?.count ?? 0

async function getOverview(req, res) {
    try {
        const now = new Date()
        // aggregate() does NOT auto-cast strings, so convert ids by hand
        const orgId = new mongoose.Types.ObjectId(req.orgId)
        const userId = new mongoose.Types.ObjectId(req.user.id)

        // tasks in archived projects are closed work: leave them out of every number
        const activeProjectIds = await projectModel.distinct("_id", {
            organization: req.orgId,
            status: { $ne: "archived" },
        })

        const open = { status: { $ne: "DONE" } }

        const [aggregated, overdueTasks] = await Promise.all([
            taskModel.aggregate([
                { $match: { organization: orgId, project: { $in: activeProjectIds } } },
                {
                    $facet: {
                        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
                        myOpen: [{ $match: { ...open, assignee: userId } }, { $count: "count" }],
                        overdue: [{ $match: { ...open, deadline: { $lt: now } } }, { $count: "count" }],
                        needsOwner: [
                            {
                                $match: {
                                    ...open,
                                    assignee: null, // matches null and missing
                                    priority: { $in: ["HIGH", "URGENT"] },
                                },
                            },
                            { $count: "count" },
                        ],
                        blocked: [
                            { $match: { ...open, "dependsOn.0": { $exists: true } } },
                            {
                                $lookup: {
                                    from: "tasks", // the collection behind the "task" model
                                    localField: "dependsOn",
                                    foreignField: "_id",
                                    as: "prereqs",
                                },
                            },
                            // at least ONE prerequisite that is not DONE
                            { $match: { prereqs: { $elemMatch: { status: { $ne: "DONE" } } } } },
                            { $count: "count" },
                        ],
                    },
                },
            ]),
            // the 5 most overdue tasks, as evidence behind the number
            taskModel
                .find({
                    organization: req.orgId,
                    project: { $in: activeProjectIds },
                    status: { $ne: "DONE" },
                    deadline: { $lt: now },
                })
                .sort({ deadline: 1 })
                .limit(5)
                .select("title status priority deadline project assignee")
                .lean(),
        ])

        const stats = aggregated[0]
        const byStatus = { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 }
        stats.byStatus.forEach((s) => { byStatus[s._id] = s.count })

        const projectCount = activeProjectIds.length

        return res.status(200).json({
            projects: { active: projectCount },
            tasks: {
                total: Object.values(byStatus).reduce((a, b) => a + b, 0),
                byStatus,
                myOpen: count(stats.myOpen),
                overdue: count(stats.overdue),
                blocked: count(stats.blocked),
                needsOwner: count(stats.needsOwner),
            },
            overdueTasks,
        })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Could not load overview" })
    }
}

module.exports = { getOverview }