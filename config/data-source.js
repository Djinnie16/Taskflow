require('reflect-metadata')
require('dotenv').config()
const { DataSource } = require('typeorm')
const { UserSchema } = require('../entities/Users')
const { TaskSchema } = require('../entities/Tasks')
const { ProjectSchema } = require('../entities/Projects')
const { TeamSchema } = require('../entities/Team')
const { TeamMemberSchema } = require('../entities/TeamMember')
const { TeamInvitationSchema } = require('../entities/TeamInvitation')
const { ProjectTeamShareSchema } = require('../entities/ProjectTeamShare')

const AppDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    entities: [TaskSchema, ProjectSchema, UserSchema, TeamSchema, TeamMemberSchema, TeamInvitationSchema, ProjectTeamShareSchema],
    synchronize: true,
    logging: true,
})

module.exports = { AppDataSource }