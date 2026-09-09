const { EntitySchema } = require('typeorm')
const TeamMemberSchema = new EntitySchema({
    name: 'TeamMember',
    tableName: 'team_members',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid'
        },
        role: {
            type: 'enum',
            enum: ['member', 'owner'],
            default: 'member'
        },
        joinedAt: {
            type: 'datetime',
            createDate: true
        }
    },
    relations: {
        team: {
            type: 'many-to-one',
            target: 'Team',
            joinColumn: { name: 'teamId' },
            inverseSide: 'members',
            onDelete: 'CASCADE'
        },
        user: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'userId' },
            onDelete: 'CASCADE'
        }
    },
    uniques: [
        { columns: ['team', 'user'] }
    ]
})
module.exports = { TeamMemberSchema }