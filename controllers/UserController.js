const userService = require('../services/userService')

class UserController {
    async register(req, res) {
        try {
            const user = await userService.register(req.body)
            res.status(200).json({
                message: 'User registered successsfully',
                user
            })
        }
        catch (error) {
            res.status(400).json({ error: error.message })
        }
    }
    async login(req, res) {
        try {
            const result = await userService.login(req.body)
            res.status(200).json({
                message: 'login successful',
                ...result    //token and user
            })
        } catch (error) {
            res.status(401).json({ error: error.message })
        }
    }

    //User management
    async getAllUsers(req, res) {
        try {
            const users = await userService.getAllUsers()
            res.status(200).json({
                message: 'All users',
                count: users.length,
                users
            })
        } catch (error) {
            res.status(400).json({ error: error.message })
        }
    }
    async getUserById(req, res) {
        try {
            const user = await userService.getUserById(req.params.id)
            res.status(200).json({
                message: 'User retrieved successfully',
                user
            })
        } catch (error) {
            res.status(400).json({ error: error.message })
        }
    }
    async updateUser(req, res) {
        try {
            const user = await userService.updateUser(req.params.id, req.body)
            res.status(200).json({
                message: "User updated successfully",
                user
            })
        } catch (error) {
            res.status(400).json({ error: error.message })
        }
    }
    async deleteUser(req, res) {
        try {
            const user = await userService.deleteUser(req.params.id)
            res.status(200).json({
                message: 'User deleted successfully',
                user
            })
        } catch (error) {
            res.status(400).json({ error: error.message })
        }
    }

    //Get current logged in users
    async getMe(req, res) {
        try {
            //req.user is set by the auth middleware
            const user = await userService.getUserById(req.user.id)
            res.status(200).json({
                message: 'current User',
                user
            })
        } catch (error) {
            res.status(500).json({ error: error.message })
        }
    }

}

module.exports = new UserController()