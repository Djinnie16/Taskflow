const API_URL = 'http://localhost:3000/tasks';

// Load tasks on page load
document.addEventListener('DOMContentLoaded', loadTasks);

// Handle form submission
document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const taskData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        status: document.getElementById('status').value,
        priority: document.getElementById('priority').value,
        dueDate: document.getElementById('dueDate').value || null,
        project: document.getElementById('project').value || 'default',
        createdBy: document.getElementById('createdBy').value || 'anonymous'
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();

        if (response.ok) {
            showMessage('Task created successfully! ✅', 'success');
            document.getElementById('taskForm').reset();
            loadTasks(); // Refresh the task list
        } else {
            showMessage(result.error || 'Failed to create task', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server. Make sure the server is running.', 'error');
    }
});

// Load and display tasks
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        const taskList = document.getElementById('taskList');

        if (result.tasks && result.tasks.length > 0) {
            taskList.innerHTML = result.tasks.map(task => `
                <div class="task-item">
                    <h3>${escapeHtml(task.title)}</h3>
                    <p>${escapeHtml(task.description || 'No description')}</p>
                    <div class="meta">
                        <span class="badge ${task.priority}">${task.priority}</span>
                        <span class="badge ${task.status}">${task.status}</span>
                        ${task.dueDate ? `📅 ${formatDate(task.dueDate)}` : ''}
                        ${task.project ? `📁 ${escapeHtml(task.project)}` : ''}
                        ${task.createdBy ? `👤 ${escapeHtml(task.createdBy)}` : ''}
                    </div>
                </div>
            `).join('');
        } else {
            taskList.innerHTML = '<div class="no-tasks">No tasks yet. Create one above! 🚀</div>';
        }
    } catch (error) {
        document.getElementById('taskList').innerHTML =
            '<div class="no-tasks" style="color: #dc3545;">Failed to load tasks. Make sure the server is running.</div>';
    }
}

// Show message
function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageEl.className = 'message';
    }, 5000);
}

// Helper: Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Helper: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}