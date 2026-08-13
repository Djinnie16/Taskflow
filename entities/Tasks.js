const { EntitySchema } = require('typeorm')
const TaskSchema = new EntitySchema({
    name: 'Task',
    tableName: 'tasks',
    columns: {
        id: {
            type: 'uuid',
            primary: true,
            generated: 'uuid'
        },
        title: {
            type: 'varchar',
            length: 255,
            nullable: false
        },
        description: {
            type: 'text',
            nullable: true,
            default: ''
        },
        status: {
            type: 'enum',
            enum: ['pending', 'in-progress', 'completed'],
            default: 'pending'
        },
        priority: {
            type: 'enum',
            enum: ['low', 'medium', 'high'],
            default: 'medium'
        },
        dueDate: {
            type: 'date',
            nullable: true
        },
        createdBy: {
            type: 'varchar',
            length: 100,
            default: 'user'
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
        project: {
            type: 'many-to-one',
            target: 'Project',
            joinColumn: {
                name: 'projectId'
            },
            nullable: false,
            inverseSide: 'tasks'
        }
    }
})

module.exports = { TaskSchema }