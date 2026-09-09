const { EntitySchema } = require('typeorm')

const ProjectTeamShareSchema = new EntitySchema({
    name: 'ProjectTeamShare',
    tableName: 'project_team_shares',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid'
        },
        permission: {
            type: 'enum',
            enum: ['view', 'edit'],
            default: 'view'
        },
        createdAt: {
            type: 'datetime',
            createDate: true
        }
    },
    relations: {
        project: {
            type: 'many-to-one',
            target: 'Project',
            joinColumn: { name: 'projectId' },
            onDelete: 'CASCADE'
        },
        team: {
            type: 'many-to-one',
            target: 'Team',
            joinColumn: { name: 'teamId' },
            inverseSide: 'sharedProjects',
            onDelete: 'CASCADE'
        },
        sharedBy: {
            type: 'many-to-one',
            target: 'User',
            joinColumn: { name: 'sharedById' },
            nullable: false
        }
    },
    uniques: [
        { columns: ['project', 'team'] }
    ]
})
module.exports = { ProjectTeamShareSchema }