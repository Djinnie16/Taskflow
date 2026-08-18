const { AppDataSource } = require('../config/data-source');
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'Change this to a very long string'
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d'

class UserService {
    getRepository() {
        return AppDataSource.getRepository('User')
    }

    async hashPassword(password) {
        const salt = await bcrypt.genSalt(12)
        return bcrypt.hash(password, salt)
    }
    async comparePassword(plain, hashed) {
        return bcrypt.compare(plain, hashed)
    }

    //Registration
    async register(data) {
        try {
            const { username, email, password, role = 'user' } = data
            if (!username || username.trim() === '') {
                throw new Error('Username is required')
            }
            if (!email || email.trim() === '') {
                throw new Error('Email is required')
            }
            if (!password || password.length < 6) {
                throw new Error('Password must be at least 6 characters long')
            }

            const repo = this.getRepository()

            //Check uniqueness
            const existing = await repo.findOne({
                where: [
                    { email: email.toLowerCase().trim() },
                    { username: username.trim() }
                ]
            })
            if (existing) {
                throw new Error("Username or email already exists")
            }
            const hashedPassword = await this.hashPassword(password)
            const user = repo.create({
                username: username.trim(),
                email: email.toLowerCase().trim(),
                password: hashedPassword,
                role
            })
            const savedUser = await repo.save(user)

            //Never return the password
            const { password: _, ...safeUser } = savedUser
            return safeUser

        } catch (error) {
            throw new Error(`Failed to register user: ${error}`)
        }
    }

    //Login
    async login({ email, password }) {
        try {
            if (!email || !password) {
                throw new Error('Email and password are required')
            }

            const repo = this.getRepository()

            // We need the password column (it has select: false)
            const user = await repo
                .createQueryBuilder('user')
                .addSelect('user.password')
                .where('user.email = :email', { email: email.toLowerCase().trim() })
                .getOne()

            if (!user || !user.isActive) {
                throw new Error('Invalid credentials')
            }
            const isMatch = await this.comparePassword(password, user.password)
            if (!isMatch) {
                throw new Error('Invalid credentials')
            }
            const token = jwt.sign({
                id: user.id,
                email: user.email,
                role: user.role
            },
                JWT_SECRET,
                { expiresIn: JWT_EXPIRES }
            )
            const { password: _, safeUser } = user
            return { token, user: safeUser }

        } catch (error) {
            throw new Error('Failed to login: ' + error.message)
        }
    }

    //Basic user crud
    async getAllUsers() {
        try {
            return await this.getRepository().find({
                order: { createdAt: 'DESC' },
                select: ['id', 'username', 'email', 'isActive', 'role', 'createdAt', 'updateAt']
            })
        } catch (error) {
            throw new Error(`Failed to fetch users: ${error}`)
        }
    }
    async getUserById(id) {
        try {
            const user = await this.getRepository().findOne({
                where: { id },
                select: ['id', 'username', 'email', 'isActive', 'role', 'createdAt', 'updateAt']
            })
            if (!user) {
                throw new Error('User not found')
            }
            return user
        } catch (error) {
            throw new Error(`Failed to fetch user: ${error}`)
        }
    }
    async updateUser(id, updateData) {
        try {
            const repo = this.getRepository()
            const user = await repo.findOne({ id })
            if (!user) {
                throw new Error('User not found')
            }
            //Only allow certain fields to be updated
            const allowed = {}
            if (updateData.username !== undefined) allowed.username = updateData.username.trim()
            if (updateData.email !== undefined) allowed.email = updateData.email.toLowerCase().trim()
            if (updateData.role !== undefined) allowed.role = updateData.role
            if (updateData.isActive !== undefined) allowed.isActive = updateData.isActive

            // Optional password change
            if (updateData.password) {
                if (updateData.password.length < 6) {
                    throw new error('Password must be at least 6 characters long')
                }
                allowed.password = await this.hashPassword(updateData.password)
            }
            repo.merge(user, allowed)
            const updated = await repo.save(user)
            //don't return the password
            const { password: _, ...safeUser } = updated
            return safeUser
        } catch (error) {
            throw new Error(`Failed to update user: ${error}`)
        }
    }
    async deleteUser(id) {
        try {
            const repo = this.getRepository()
            const user = await repo.findOneBy({ id })
            if (!user) {
                throw new Error("User not found")
            }
            await repo.remove(user)
            return { id: user.id, username: user.username }
        } catch (error) {
            throw new Error(`Failed to delete user: ${error.message}`)
        }
    }

}
module.exports = new UserService()