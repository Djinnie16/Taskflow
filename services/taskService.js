const { AppDataSource } = require('../config/data-source')
const Task = require('../models/tasks');

class TaskService {
    getRepository() {
        return AppDataSource.getRepository('Task')
    }

    async createTask(taskData) {
        try {
            if (!taskData.projectId || taskData.projectId.trim() === '') {
                throw new Error("Project ID is required")
            }
            const task = new Task(taskData)
            task.validate()

            const repo = this.getRepository()

            // Optional but recommended: check that the project really exists
            const projectRepo = AppDataSource.getRepository('Project');
            const project = await projectRepo.findOneBy({ id: taskData.projectId });
            if (!project) {
                throw new Error('Selected project does not exist');
            }

            const newTask = repo.create({
                ...task.toJSON(),
                project: taskData.projectId ? { id: taskData.projectId } : null
            })
            const savedTask = await repo.save(newTask)
            return savedTask
        } catch (error) {
            throw new Error(`Failed to create task: ${error.message}`)
        }
    }
    async getAllTasks() {
        try {
            return await this.getRepository().find({
                order: { createdAt: 'DESC' }
            })
        } catch (error) {
            throw new Error(`Failed to fetch tasks: ${error.message}`);

        }
    }
    async getTaskById(id) {
        try {
            const task = await this.getRepository().findOneBy({ id })

            if (!task) {
                throw new Error("Task Not found")
            }
            return task
        } catch (error) {
            throw new Error("failed to fetch task: ${error.message}");
        }
    }
    async updateTask(id, updateData) {
        try {
            //Basic validation
            if (updateData.title !== undefined && updateData.title.trim() === '') {
                throw new Error("Task title cannot be empty");
            }
            if (updateData.status) {
                const validStatuses = ['pending', 'in-progress', 'completed']
                if (!validStatuses.includes(updateData.status)) {
                    throw new Error("Invalid status")
                }
            }
            if (updateData.priority) {
                const priorities = ['high', 'medium', 'low']
                if (!priorities.includes(updateData.priority)) {
                    throw new Error("Invalid priority")
                }
            }
            if (updateData.projectId !== undefined) {
                if (!updateData.projectId || updateData.projectId.trim()) {
                    throw new Error("Project ID cannot be empty")
                }
            }

            const repo = this.getRepository()
            const existing = await repo.findOne({
                where: { id },
                relations: ['project']
            })
            if (!existing) {
                throw new Error("Task not found")
            }
            // Handle project relation separately
            if (updateData.projectId !== undefined) {
                const projectRepo = AppDataSource.getRepository('Project');
                const project = await projectRepo.findOneBy({ id: updateData.projectId });
                if (!project) {
                    throw new Error('Selected project does not exist');
                }
                if (updateData.projectId === null || updateData.projectId === '') {
                    existing.project = null; // remove project
                } else {
                    existing.project = { id: updateData.projectId }; // assign new project
                }
                delete updateData.projectId; // remove so it doesn't go into merge
            }
            //merge the updates
            repo.merge(existing, updateData)
            await repo.save(existing)

            //Return updated task
            return existing
        } catch (error) {
            throw new Error("Failed to update task: ${error.message}");
        }
    }
    async deleteTask(id) {
        try {
            const repo = this.getRepository()
            const existing = await repo.findOneBy({ id })
            if (!existing) {
                throw new Error('Task not found')
            }

            await repo.remove(existing)
            return existing // return the deleted task (same behaviour as before)
        } catch (error) {
            throw new Error(`Failed to delete task: ${error.message}`)
        }
    }
}

module.exports = new TaskService()