const { EntitySchema } = require('typeorm')
const bcrypt = require('bcryptjs')

const UserSchema = new EntitySchema({
    name: 'User',
    tableName: 'users',
    columns: {
        id: {
            type: 'int',
            primary: true,
            generated: true
        },
        username: {
            type: 'varchar',
            length: 50,
            unique: true,
            nullable: false
        },
        email: {
            type: 'varchar',
            length: 100,
            unique: true,
            nullable: false
        },
        password: {
            type: 'varchar',
            length: 255,
            nullable: false,
            select: false
        },
        role: {
            type: 'enum',
            enum: ['admin', 'user'],
            default: 'user'
        },
        isActive: {
            type: 'boolean',
            default: true
        },
        createdAt: {
            type: 'datetime',
            createDate: true,
            name: 'created_at'
        },
        updatedAt: {
            type: 'datetime',
            updateDate: true,
            name: 'updated_at'
        }
    },
    relations: {
        projects: {
            type: 'one-to-many',
            target: 'Project',
            inverseSide: 'user'
        },
        ownedTeams: {
            type: 'one-to-many',
            target: 'Team',
            inverseSide: 'owner'
        },
        teamMemberships: {
            type: 'one-to-many',
            target: 'TeamMember',
            inverseSide: 'User'
        }
    }
})

//Helper methods for user entity
class User {
    async hashPassword() {
        if (this.password) {
            const salt = await bcrypt.genSalt(12)
            this.password = await bcrypt.hash(this.password, salt)
        }
    }
    async comparePassword(attempt) {
        return await bcrypt.compare(attempt, this.password)
    }
}

module.exports = { UserSchema, User }