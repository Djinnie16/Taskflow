const express = require('express')
const router = express.Router()
const UserController = require('../controllers/UserController')
const { authenticate, requireRole } = require('../Middleware/auth.middleware')

//public
router.post('/register', UserController.register.bind(UserController))
router.post('/login', UserController.login.bind(UserController))

//private 
router.get('/me', authenticate, UserController.getMe.bind(UserController))

//Admin only
router.get('/', authenticate, requireRole('admin'), UserController.getAllUsers.bind(UserController))
router.get('/:id', authenticate, requireRole('admin'), UserController.getUserById.bind(UserController))
router.put('/:id', authenticate, requireRole('admin'), UserController.updateUser.bind(UserController))
router.delete('/:id', authenticate, requireRole('admin'), UserController.deleteUser.bind(UserController))

module.exports = router
