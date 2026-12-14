const taskModel = require("../models/task.model")

// Would "taskId depends on newPrereqId" create a loop?
// Yes if newPrereqId can already reach taskId by following dependsOn.
async function wouldCreateCycle(orgId, projectId, taskId, newPrereqId) {
    const tasks = await taskModel
        .find({ organization: orgId, project: projectId })
        .select("dependsOn")
        .lean()

    // id -> [prerequisite ids], all as strings
    const graph = new Map(
        tasks.map((t) => [String(t._id), (t.dependsOn || []).map(String)])
    )

    const target = String(taskId)
    const stack = [String(newPrereqId)]
    const visited = new Set()

    while (stack.length) {
        const current = stack.pop()
        if (current === target) return true
        if (visited.has(current)) continue
        visited.add(current)
        for (const next of graph.get(current) || []) stack.push(next)
    }
    return false
}

// prerequisites of this task that are not DONE yet
async function getOpenPrerequisites(task) {
    if (!task.dependsOn || task.dependsOn.length === 0) return []
    return taskModel
        .find({ _id: { $in: task.dependsOn }, organization: task.organization, status: { $ne: "DONE" } })
        .select("title")
        .lean()
}

module.exports = { wouldCreateCycle, getOpenPrerequisites }