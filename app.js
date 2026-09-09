require('dotenv').config()
require('reflect-metadata')

const express = require('express')
const path = require('path')

// Existing routes
const taskRoutes = require('./routes/taskRoutes')
const projectRoutes = require('./routes/projectRoutes')
const teamRoutes = require('./routes/teamRoutes')

// NEW: User / Auth routes
const userRoutes = require('./routes/userRoutes')          // ← create this file

// NEW: Auth middleware
const { authenticate } = require('./Middleware/auth.middleware')  // ← create this file

const { AppDataSource } = require('./config/data-source')

const app = express()
const PORT = process.env.PORT || 3000

// ---------- Middleware ----------
app.use(express.json())

// Serve static files
app.use(express.static(path.join(__dirname, 'public')))

// ---------- HTML pages (public) ----------
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'))
})

app.get('/projects', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'projects.html'))
})

app.get('/create-project', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create-project.html'))
})

app.get('/tasks', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'tasks.html'))
})

app.get('/create', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create.html'))
})

// Optional: login / register pages (if you create them later)
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'))
})
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'))
})
app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});
app.get('/update-project', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'update-project.html'));
});
app.get('/view-project', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'view-project.html'));
});
app.get('/teams', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'teams.html'));
});
app.get('/create-team', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create-team.html'));
});
// ---------- API Routes ----------

// Public auth routes (register + login)
app.use('/api/auth', userRoutes)          // ← NEW

// Protect project & task routes with authentication
app.use('/api/projects', authenticate, projectRoutes)   // ← added authenticate
app.use('/api/tasks', authenticate, taskRoutes)         // ← added authenticate
app.use('/api/teams', authenticate, teamRoutes)     // ← all team endpoints require login

// ---------- Start server ----------
async function startServer() {
    try {
        await AppDataSource.initialize()
        console.log('Database connected successfully with typeorm')

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`)
        })
    } catch (error) {
        console.log('Error during data source initialization: ', error)
        process.exit(1)
    }
}

startServer()

module.exports = app