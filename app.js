const express = require('express')
const path = require('path')
const taskRoutes = require('./routes/taskRoutes')

const app = express()
const PORT = process.env.PORT || 3000

//middleware to parse json
app.use(express.json())

//Serve static  files
app.use(express.static(path.join(__dirname, 'public')))

//Register the routes
app.use('/tasks', taskRoutes)

// Serve the html page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'))
})

//Health check
app.get('/', (req, res) => {
    res.json({
        message: 'Task Manager API is running',
        endpoints: {
            createTask: 'POST /tasks'
        }
    })
})

//Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})

module.exports = app