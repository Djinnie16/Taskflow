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
}

module.exports = new TaskService();