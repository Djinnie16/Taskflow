const express = require('express')
const path = require('path')
const taskRoutes = require('./routes/taskRoutes')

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

//Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})

module.exports = app