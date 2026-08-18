require('reflect-metadata')
require('dotenv').config()
const { DataSource } = require('typeorm')
const { UserSchema } = require('../entities/Users')
const { TaskSchema } = require('../entities/Tasks')
const { ProjectSchema } = require('../entities/Projects')

const AppDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    entities: [TaskSchema, ProjectSchema, UserSchema],
    synchronize: true,
    logging: true,
})

module.exports = { AppDataSource }