const { AppDataSource } = require('../config/data-source')
const teamService = require('./teamService')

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
            //owned projects
            const owned = await this.getRepository().find({
                where: { user: { id: userId } },
                order: { createdAt: 'DESC' },
                relations: { tasks: true }
            })
            //team /shared projects
            const shared = await AppDataSource
                .getRepository('ProjectTeamShare')
                .createQueryBuilder('share')
                .innerJoinAndSelect('share.project', 'project')
                .leftJoinAndSelect('project.tasks', 'tasks')
                .leftJoinAndSelect('project.user', 'owner')
                .innerJoin('share.team', 'team')
                .innerJoin('team.members', 'member')
                .where('member.userId = :userId', { userId })
                .getMany()

            const sharedProjects = shared.map(s => s.project)

            // Avoid duplicates (in case a user owns a project that is also shared)
            const all = [...owned]
            const ownedIds = new Set(owned.map(p => p.id))
            for (const p of sharedProjects) {
                if (!ownedIds.has(p.id)) {
                    all.push(p)
                }
            }

            // Sort by createdAt DESC
            all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            return all
        } catch (error) {
            throw new Error(`Failed to fetch the projects: ${error.message}`)
        }
    }
    async getProjectById(id, userId) {
        try {
            // Use the helper from TeamService
            const canAccess = await teamService.userCanAccessProject(userId, id, 'view')
            if (!canAccess) {
                throw new Error('Project not found')
            }

            const project = await this.getRepository().findOne({
                where: { id },
                relations: { tasks: true, user: true }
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
            // Only owner OR users with 'edit' permission on a team share can update
            const canEdit = await teamService.userCanAccessProject(userId, id, 'edit')
            if (!canEdit) {
                throw new Error('Project not found or you do not have permission to edit it')
            }

            const repo = this.getRepository()
            const project = await repo.findOne({
                where: { id }
            })

            if (!project) {
                throw new Error('The project that you are trying to update is not there')
            }

            if (updateData.name !== undefined && updateData.name.trim() === '') {
                throw new Error('Project name cannot be empty')
            }

            repo.merge(project, {
                name: updateData.name !== undefined ? updateData.name.trim() : project.name,
                description: updateData.description !== undefined ? updateData.description : project.description
            })

            return await repo.save(project)
        } catch (error) {
            throw new Error(`Failed to update the project: ${error.message}`)
        }
    }
    async deleteProject(id, userId) {
        try {
            // Keep delete restricted to the real owner only
            const repo = this.getRepository()
            const project = await repo.findOne({
                where: { id, user: { id: userId } },
                relations: { tasks: true }
            })

            if (!project) {
                throw new Error('Project not found')
            }

            const hasPendingTasks = project.tasks.some(
                (task) => task.status !== 'completed'
            )
            if (hasPendingTasks) {
                throw new Error('Cannot delete a project with pending tasks')
            }

            await repo.remove(project)
            return project
        } catch (error) {
            throw new Error(`Failed to delete the project: ${error.message}`)
        }
    }
}

module.exports = new ProjectService()