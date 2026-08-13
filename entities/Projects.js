const { EntitySchema } = require('typeorm')

const ProjectSchema = new EntitySchema({
    name: 'Project',
    tableName: 'projects',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid'
        },
        name: {
            type: 'varchar',
            length: 150,
            nullable: false
        },
        description: {
            type: 'text',
            nullable: true,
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
        tasks: {
            type: 'one-to-many',
            target: 'Task',
            inverseSide: 'project'
        }
    }
})

module.exports = { ProjectSchema }