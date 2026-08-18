const jwt = require('jsonwebtoken')
const { AppDataSource } = require('../config/data-source')

const JWT_SECRET = process.env.JWT_SECRET || 'Change this to a very long string'

const authenticate = async (req, res, next) => {
    // -----------------------------------
    // 1. Get token from Authorization header
    // -----------------------------------
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'No token provided'
        })
    }

    const token = authHeader.split(' ')[1]

    // -----------------------------------
    // 2. Verify JWT
    // -----------------------------------
    let decoded

    try {
        decoded = jwt.verify(token, JWT_SECRET)
    } catch (error) {
        console.error('JWT authentication error:', error.message)

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'Token has expired'
            })
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: 'Invalid token'
            })
        }

        return res.status(401).json({
            error: 'Failed to authenticate token'
        })
    }

    // -----------------------------------
    // 3. Find the user in the database
    // -----------------------------------
    try {
        const user = await AppDataSource.getRepository('User').findOne({
            where: {
                id: decoded.id
            },
            select: {
                id: true,
                username: true,
                email: true,
                role: true,
                isActive: true
            }
        })

        if (!user) {
            return res.status(401).json({
                error: 'User associated with token does not exist'
            })
        }

        if (!user.isActive) {
            return res.status(401).json({
                error: 'User account is inactive'
            })
        }

        // Attach authenticated user to request
        req.user = user

        next()

    } catch (error) {
        console.error('Database error during authentication:', error)

        return res.status(500).json({
            error: 'Database error while authenticating user'
        })
    }
}


// -----------------------------------
// Role authorization middleware
// -----------------------------------

const requireRole = (...roles) => {
    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                error: 'User is not authenticated'
            })
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Insufficient permissions'
            })
        }

        next()
    }
}


module.exports = {
    authenticate,
    requireRole
}