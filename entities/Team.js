const { EntitySchema } = require('typeorm')
const TeamSchema = new EntitySchema({
    name: 'Team',
    tablename: 'teams',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid',
        },
        name: {
            type: 'varchar',
            length: 100,
            nullable: false
        },
        description: {
            type: 'text',
            default: ''
        },
        createdAt: {
            type: 'datetime',
            createDate: true
        },
        updatedAt: {
            type: 'datetime',
            updateDate: true
        }
    },
    relations: {
        owner: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'ownerId' },
            nullable: false,
            onDelete: 'CASCADE',
        },
        members: {
            type: 'one-to-many',
            target: 'TeamMember',
            inverseSide: 'team'
        },
        invitations: {
            type: 'one-to-many',
            target: 'TeamInvitation',
            inverseSide: 'team'
        },
        sharedProjects: {
            type: 'one-to-many',
            target: 'ProjectTeamShare',
            inverseSide: 'team'
        }
    }
})

module.exports = { TeamSchema }