const express = require('express')
const router = express.Router()
const TaskController = require('../controllers/taskController')

//POST tasks
router.post('/', TaskController.createTask)

//Get all tasks
router.get('/', TaskController.getAllTasks)
module.exports = router
