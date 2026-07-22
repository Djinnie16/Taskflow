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
    async getTaskById(req, res) {
        try {
            const { id } = req.params
            const task = await taskService.getTaskById(id)

            if (!task) {
                return res.status(404).json({
                    error: 'Task not found'
                })
            }

            res.status(200).json({
                message: "Task fetched successfully",
                task: task
            })
        } catch (error) {
            res.status(400).json({
                error: error.message
            })
        }
    }
    async updateTask(req, res) {
        try {
            const { id } = req.params
            const updateData = req.body

            //check if there is data to update
            if (Object.keys(updateData).length === 0) {
                return res.status(400).json({
                    error: "No update data provided"
                })
            }

            //Call a service
            const updatedTask = await taskService.updateTask(id, updateData)
            res.status(200).json({
                message: "Task updated successfully",
                task: updatedTask
            })
        } catch (error) {
            res.status(400).json({
                error: error.message
            })

        }
    }
    async deleteTask(req, res) {
        try {
            const { id } = req.params
            const deletedTask = await taskService.deleteTask(id)

            res.status(200).json({
                message: "Task deleted successfully",
                task: deletedTask
            })
        } catch (error) {
            res.status(404).json({
                error: error.message
            })
        }
    }
}

module.exports = new TaskController