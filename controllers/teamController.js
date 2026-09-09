// controllers/teamController.js
const teamService = require('../services/teamService')

class TeamController {
    async create(req, res) {
        try {
            const team = await teamService.createTeam(req.body, req.user)
            res.status(201).json({ message: 'Team created', team })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }

    async getMyTeams(req, res) {
        try {
            const teams = await teamService.getMyTeams(req.user.id)
            res.json({ teams })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }

    async getTeam(req, res) {
        try {
            const team = await teamService.getTeamById(req.params.id, req.user.id)
            res.json({ team })
        } catch (e) {
            res.status(404).json({ error: e.message })
        }
    }

    async invite(req, res) {
        try {
            const invite = await teamService.inviteUser(req.params.id, req.body, req.user)
            res.status(201).json({ message: 'Invitation sent', invite })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }

    async acceptInvite(req, res) {
        try {
            const team = await teamService.acceptInvitation(req.params.token, req.user)
            res.json({ message: 'Joined team', team })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }

    async shareProject(req, res) {
        try {
            const share = await teamService.shareProjectWithTeam(
                req.params.projectId,
                req.params.teamId,
                req.body.permission,
                req.user
            )
            res.json({ message: 'Project shared', share })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }

    async getSharedProjects(req, res) {
        try {
            const shares = await teamService.getSharedProjectsForTeam(req.params.id, req.user.id)
            res.json({ projects: shares.map(s => s.project) })
        } catch (e) {
            res.status(400).json({ error: e.message })
        }
    }
}

module.exports = new TeamController()