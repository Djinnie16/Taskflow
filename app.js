require('dotenv').config()
require('reflect-metadata')

const express = require('express')
const path = require('path')
const taskRoutes = require('./routes/taskRoutes')
const projectRoutes = require('./routes/projectRoutes');
const { AppDataSource } = require('./config/data-source')

const app = express()
const PORT = process.env.PORT || 3000

//middleware to parse json
app.use(express.json())

//Serve static  files
app.use(express.static(path.join(__dirname, 'public')))

// Serve the html page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'))
})

//Serve projects list page
app.get('/projects', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'projects.html'));
});

app.get('/create-project', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create-project.html'));
});

// Serve tasks list page
app.get('/tasks', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'tasks.html'));
});

// Create task page (you can reuse or make a dedicated form later)
app.get('/create', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create.html')); // temporarily use old form, we'll improve soon
});

//Register the routes
app.use('/api/tasks', taskRoutes)
app.use('/api/projects', projectRoutes);

//Start the server only after Database is ready
async function startServer() {
    try {
        await AppDataSource.initialize()
        console.log("Database connected successfully with typeorm")
        //listen to port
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