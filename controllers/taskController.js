const taskService = require('../services/taskService');

class TaskController {
    async createTask(req, res) {
        try {
            //Read incoming data
            const taskData = req.body

            //Input validation
            if (!taskData.title) {
                return res.status(400).json({
                    error: 'Title is required'
                })
            }

            //call a service
            const newTask = await taskService.createTask(taskData)

            //return a res
            res.status(201).json({
                message: 'Task created successfully',
                task: newTask
            })
        } catch (error) {
            res.status(400).json({
                error: error.message
            })
        }
    }
    async getAllTasks(req, res) {
        try {
            const tasks = await taskService.getAllTasks()
            res.status(200).json({
                message: 'Successfully fetched all tasks',
                count: tasks.length,
                tasks: tasks
            })
        } catch (error) {
            res.status(400).json({
                error: error.message
            })
        }
    }
}

module.exports = new TaskController