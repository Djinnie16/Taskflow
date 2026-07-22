const express = require('express')
const router = express.Router()
const TaskController = require('../controllers/taskController')

//POST tasks
router.post('/', TaskController.createTask)

//Get all tasks
router.get('/', TaskController.getAllTasks)

//Get details of a single task by Id
router.get('/:id', TaskController.getTaskById)

//Update task by Id
router.put('/:id', TaskController.updateTask)

//Delete task by Id
router.delete('/:id', TaskController.deleteTask)

module.exports = router
