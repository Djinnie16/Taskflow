// migrate.js
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const Database = require('./config/database'); // adjust path if needed

async function migrate() {
    try {
        const filePath = path.join(__dirname, 'data', 'tasks.json') // change if your file is elsewhere
        const tasks = JSON.parse(fs.readFileSync(filePath, 'utf8'))

        console.log(`Found ${tasks.length} tasks. Migrating...`)

        for (const task of tasks) {
            await Database.create(task);
            console.log(`✓ Migrated: ${task.title}`)
        }

        console.log('Migration complete!')
        process.exit(0)
    } catch (err) {
        console.error('Migration failed:', err.message)
        process.exit(1)
    }
}

migrate()