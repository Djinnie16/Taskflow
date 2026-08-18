const projectService = require('../services/projectService')

class ProjectController {
    async createProject(req, res) {
        try {
            const project = await projectService.createProject(req.body, req.user)
            res.status(201).json({
                message: 'Project Created successfully',
                project
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }
    async getAllProjects(req, res) {
        try {
            const projects = await projectService.getAllProjects(req.user.id)
            res.status(200).json({
                message: 'All Projects',
                count: projects.length,
                projects
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }
    async getProjectByid(req, res) {
        try {
            const project = await projectService.getProjectById(req.params.id, req.user.id)
            res.status(200).json({
                message: 'Project project successfully!',
                project
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }
    async updateProject(req, res) {
        try {
            const project = await projectService.updateProject(req.params.id, req.body, req.user.id)
            res.status(200).json({
                message: 'Project updated successfully!',
                project
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }
    async deleteProject(req, res) {
        try {
            const project = await projectService.deleteProject(req.params.id, req.user.id)
            res.status(200).json({
                message: 'Project deleted successfully',
                project
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }
}

module.exports = new ProjectController()