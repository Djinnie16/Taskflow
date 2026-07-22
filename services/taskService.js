const Database = require('../config/database');
const Task = require('../models/tasks');

class TaskService {
    async createTask(taskData) {
        try {
            const task = new Task(taskData)
            task.validate()
            const tasks = await Database.readTasks();
            tasks.push(task.toJSON());
            await Database.writeTasks(tasks);
            return task.toJSON();
        } catch (error) {
            throw new Error(`Failed to create task: ${error.message}`)
        }
    }
    async getAllTasks() {
        try {
            const tasks = await Database.readTasks()
            return tasks
        } catch (error) {
            throw new Error(`Failed to fetch tasks: ${error.message}`);

        }
    }
    async getTaskById(id) {
        try {
            const tasks = await Database.readTasks()
            const task = tasks.find(t => t.id === id)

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
            const tasks = await Database.readTasks()
            const taskIndex = tasks.findIndex(t => t.id === id)

            if (taskIndex === -1) {
                throw new Error("Task not found");
            }

            //Get an existing task
            const existingTask = tasks[taskIndex]

            //Create updated task(preserve id and created at)
            const updatedTask = {
                ...existingTask,
                ...updateData,
                id: existingTask.id,
                createdAt: existingTask.createdAt,
                updatedAt: new Date().toISOString(),
            }

            //Validate if title is empty
            if (updateData.title !== undefined && (!updateData || updateData.title.trim() === '')) {
                throw new Error("Task title is required");
            }

            //Validate Status if provided
            if (updateData.status) {
                const validStatuses = ['pending', 'in-progress', 'completed']
                if (!validStatuses.includes(updateData.status)) {
                    throw new Error("Invalid Status");
                }
            }

            //Validate Priority
            if (updateData.priority) {
                const priorities = ['high', 'medium', 'low']
                if (!priorities.includes(updateData.priority)) {
                    throw new Error("Invalid priority");

                }
            }

            //Update Task
            tasks[taskIndex] = updatedTask
            await Database.writeTasks(tasks)
            return updatedTask
        } catch (error) {
            throw new Error("Failed to update task: ${error.message}");

        }
    }
    async deleteTask(id) {
        try {
            const tasks = await Database.readTasks()
            const taskIndex = tasks.findIndex(t => t.id === id)

            if (taskIndex === -1) {
                throw new Error("Task not found")
            }
            const deletedTask = tasks[taskIndex]
            tasks.splice(taskIndex, 1)
            await Database.writeTasks(tasks)
            return deletedTask
        } catch (error) {
            throw new Error("failed to delete task: ${error.message}");

        }
    }
}

module.exports = new TaskService();