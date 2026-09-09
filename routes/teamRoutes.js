const express = require('express')
const router = express.Router()
const TeamController = require('../controllers/teamController')
const { authenticate } = require('../Middleware/auth.middleware')

router.use(authenticate)

router.post('/', TeamController.create.bind(TeamController))
router.get('/', TeamController.getMyTeams.bind(TeamController))
router.get('/:id', TeamController.getTeam.bind(TeamController))
router.post('/:id/invite', TeamController.invite.bind(TeamController))
router.post('/invitations/:token/accept', TeamController.acceptInvite.bind(TeamController))

// Project sharing
router.post('/:teamId/projects/:projectId/share', TeamController.shareProject.bind(TeamController))
router.get('/:id/projects', TeamController.getSharedProjects.bind(TeamController))

module.exports = router