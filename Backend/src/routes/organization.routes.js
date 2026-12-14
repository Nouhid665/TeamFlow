const express = require("express")
const { authUser } = require("../middlewares/auth.middleware")
const { createOrganizationController, getMyOrganizations } = require("../controllers/org.controller")
const {requireOrgMember, requireRole} = require("../middlewares/org.middleware")
const {getOrganization, updateOrganization} = require("../controllers/org.controller")
const {listMembers} = require("../controllers/member.controller")
const {changeMemberRole} = require("../controllers/member.controller")
const {removeMember} = require("../controllers/member.controller")
const { createInvitation, listInvitations, revokeInvitation } = require("../controllers/invitation.controller")
const { createProject, listProjects, getProject, updateProject } = require("../controllers/project.controller")
const { createTask, listTasks, getTask, updateTask, deleteTask } = require("../controllers/task.controller")
const {addDependency, removeDependency} = require('../controllers/task.controller')
const { getOverview} = require("../controllers/getOverview.controller")

const router = express.Router()

/**
 * POST/api/organizations/
 * create an organization
 */
router.post("/", authUser, createOrganizationController)

/**
 * GET/api/organizations/
 * fetch all the org of curr user
 */
router.get("/", authUser, getMyOrganizations)

/**
 * GET/api/organizations/323
 * Retrieve organization details.
 * only the members can get org details
 */
router.get("/:orgId", authUser, requireOrgMember, getOrganization)

/**
 * PATCH/api/organizations/323
 * Update organization details.
 * only owner or admin can update org
 */
router.patch("/:orgId", authUser, requireOrgMember, requireRole("owner", "admin"), updateOrganization)

/**
 * GET/api/organizations/123/members
 * get the total numbers of member in an organization
 */
router.get("/:orgId/members", authUser, requireOrgMember, listMembers)

/**
 * PATCH/api/oganizations/123/members/321
 * change the role of a member , which only owner can do it 
 */
router.patch("/:orgId/members/:memberId", authUser, requireOrgMember, requireRole("owner"), changeMemberRole)

/**
 * DELETE/api/organizations/123/members/321/
 * use to remove members a member from a an organization
 */
router.delete("/:orgId/members/:memberId", authUser, requireOrgMember, requireRole("owner", "admin"), removeMember)

/**
 * POST/api/invitations/orgId/invitations
 * create a new invitation 
 */
router.post("/:orgId/invitations", authUser, requireOrgMember, requireRole("owner", "admin"), createInvitation)

/**
 * GET/api/invitations/orgId/invitations
 * fetch the total number of invitation has been send 
 */
router.get("/:orgId/invitations", authUser, requireOrgMember, requireRole("owner", "admin"), listInvitations)

/**
 * DELETE/api/invitations/orgId/invitations
 * revoke the invitations
 */
router.delete("/:orgId/invitations/:invitationId", authUser, requireOrgMember, requireRole("owner", "admin"), revokeInvitation)

/**
 * POST/api/organizations/orgId/projects
 * Create a project
 */
router.post("/:orgId/projects", authUser, requireOrgMember, requireRole("owner", "admin"), createProject)

/**
 * GET/api/organizations/orgid/projects
 * List all the project of an org
 */
router.get("/:orgId/projects", authUser, requireOrgMember, listProjects)

/**
 * GET/api/organizations/:orgId/projects/:projectId
 * get the details of a project in an org
 */
router.get("/:orgId/projects/:projectId", authUser, requireOrgMember, getProject)
/**
 * PATCH/api/organizations/:orgId/projects/:projectId
 * Update a project
 */
router.patch("/:orgId/projects/:projectId", authUser, requireOrgMember, requireRole("owner", "admin"), updateProject)


router.post("/:orgId/projects/:projectId/tasks", authUser, requireOrgMember, createTask)
router.get("/:orgId/projects/:projectId/tasks", authUser, requireOrgMember, listTasks)
router.get("/:orgId/projects/:projectId/tasks/:taskId", authUser, requireOrgMember, getTask)
router.patch("/:orgId/projects/:projectId/tasks/:taskId", authUser, requireOrgMember, updateTask)
router.delete("/:orgId/projects/:projectId/tasks/:taskId", authUser, requireOrgMember, deleteTask)

router.post("/:orgId/projects/:projectId/tasks/:taskId/dependencies", authUser, requireOrgMember, addDependency)
router.delete("/:orgId/projects/:projectId/tasks/:taskId/dependencies/:depId", authUser, requireOrgMember, removeDependency)

/**
 * GET/api/organizations/:orgId/overview
 */
router.get("/:orgId/overview", authUser, requireOrgMember, getOverview)

module.exports = router