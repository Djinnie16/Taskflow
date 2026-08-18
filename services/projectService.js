const { AppDataSource } = require('../config/data-source')

class ProjectService {
    getRepository() {
        return AppDataSource.getRepository('Project')
    }
    async createProject(data, user) {
        try {
            if (!data.name || data.name.trim() === '') {
                throw new Error('Project name is required')
            }
            const repo = this.getRepository()
            const project = repo.create({
                name: data.name.trim(),
                description: data.description || '',
                user: user
            })
            return repo.save(project)
        } catch (error) {
            throw new Error(`Failed to create the project: ${error.message}`)
        }
    }
    async getAllProjects(userId) {
        try {
            return await this.getRepository().find({
                where: { user: { id: userId } },
                order: { createdAt: 'DESC' },
                relations: { tasks: true }
            })
        } catch (error) {
            throw new Error(`Failed to fetch the projects: ${error.message}`)
        }
    }
    async getProjectById(id, userId) {
        try {
            const project = await this.getRepository().findOne({
                where: { id, user: { id: userId } },
                relations: { tasks: true }
            })
            if (!project) {
                throw new Error('Project not found')
            }
            return project
        } catch (error) {
            throw new Error(`Failed to fetch the project: ${error.message}`)
        }
    }
    async updateProject(id, updateData, userId) {
        try {
            const repo = this.getRepository()
            const project = await repo.findOneBy({
                where: { id, user: { id: userId } }
            })
            if (!project) {
                throw new Error('The project that you are trying to update is not there')
            }
            if (updateData.name !== undefined && updateData.name.trim() === '') {
                throw new Error('Project name cannot be empty')
            }
            repo.merge(project, {
                name: updateData.name,
                description: updateData.description
            })
            return await repo.save(project)
        } catch (error) {
            throw new Error(`Failed to update the project: ${error.message}`)
        }
    }
    async deleteProject(id, userId) {
        try {
            const repo = this.getRepository()
            const project = await repo.findOne({
                where: { id, user: { id: userId } },
                relations: { tasks: true }
            })
            if (!project) {
                throw new Error('Project not found')
            }

            //check if there are pending tasks
            const hasPendingTasks = project.tasks.some(
                (task) => task.status !== 'completed'
            )
            if (hasPendingTasks) {
                throw new Error(" cannot delete a project with pending tasks")
            }
            await repo.remove(project)
            return project
        } catch (error) {
            throw new Error(`Failed to delete the project: ${error.message}`)
        }
    }
}

module.exports = new ProjectService()