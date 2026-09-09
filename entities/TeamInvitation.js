const { EntitySchema } = require('typeorm')
const TeamInvitationSchema = new EntitySchema({
    name: 'TeamInvitation',
    tableName: 'team_invitations',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid'
        },
        email: {
            type: 'varchar',
            length: 100,
            nullable: true
        },
        token: {
            type: 'varchar',    //random token for accept link
            length: 64,
            unique: true
        },
        status: {
            type: 'enum',
            enum: ['pending', 'accepted', 'declined', 'expired'],
            default: 'pending'
        },
        expiresAt: {
            type: 'datetime',
            nullable: false
        },
        createdAt: {
            type: 'datetime',
            createDate: true
        }
    },
    relations: {
        team: {
            type: 'many-to-one',
            target: 'Team',
            joinColumn: { name: 'teamId' },
            inverseSide: 'invitations',
            onDelete: 'CASCADE'
        },
        invitedBy: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'invitedById' },
            nullable: false
        },
        invitedUser: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'invitedUserId' },
            nullable: true
        }
    }
})
module.exports = { TeamInvitationSchema }