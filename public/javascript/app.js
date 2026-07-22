const API_URL = 'http://localhost:3000/api/tasks';   // Updated to avoid conflict with HTML route

// Run when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Task Manager JS loaded');

    // Handle form submission (only on create page)
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        taskForm.addEventListener('submit', handleFormSubmit);
    }

    // Load tasks (only on pages with taskList element)
    const taskList = document.getElementById('taskList');
    if (taskList) {
        loadTasks();
    }
});

// Handle Create Task Form
async function handleFormSubmit(e) {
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
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();

        if (response.ok) {
            showMessage('Task created successfully! ✅', 'success');

            // Reset form
            e.target.reset();

            // Redirect to home page after 1.5 seconds
            setTimeout(() => {
                window.location.href = '/';
            }, 1500);

        } else {
            showMessage(result.error || 'Failed to create task', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server. Make sure the server is running.', 'error');
    }
}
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
                    <div class="actions">
                        <button class="view-btn" onclick="viewTask('${task.id}')">👁️ View</button>
                        <button class="edit-btn" onclick="editTask('${task.id}')">✏️ Edit</button>
                        <button class="delete-btn" onclick="deleteTask('${task.id}', '${escapeHtml(task.title)}')">🗑️ Delete</button>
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

// Show success/error message
function showMessage(text, type) {
    const messageEl = document.getElementById('message');
    if (!messageEl) return;

    messageEl.textContent = text;
    messageEl.className = `message ${type}`;

    setTimeout(() => {
        messageEl.className = 'message';
    }, 5000);
}

// Helper functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// View task functionality
async function viewTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const result = await response.json();

        if (response.ok) {
            const task = result.task;

            // Populate modal fields
            document.getElementById('viewTitle').textContent = task.title;
            document.getElementById('viewDescription').textContent = task.description || 'No description provided';

            // Status with badge
            const statusEl = document.getElementById('viewStatus');
            statusEl.innerHTML = `<span class="badge ${task.status}">${task.status}</span>`;

            // Priority with badge
            const priorityEl = document.getElementById('viewPriority');
            priorityEl.innerHTML = `<span class="badge ${task.priority}">${task.priority}</span>`;

            document.getElementById('viewDueDate').textContent = task.dueDate ? formatDate(task.dueDate) : 'Not set';
            document.getElementById('viewProject').textContent = task.project || 'Default';
            document.getElementById('viewCreatedBy').textContent = task.createdBy || 'Anonymous';
            document.getElementById('viewCreatedAt').textContent = new Date(task.createdAt).toLocaleString();
            document.getElementById('viewUpdatedAt').textContent = new Date(task.updatedAt).toLocaleString();

            // Show modal
            document.getElementById('viewModal').style.display = 'block';
        } else {
            showMessage('Failed to load task details', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Modal close handlers
document.getElementById('closeViewModal').addEventListener('click', () => {
    document.getElementById('viewModal').style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', (event) => {
    const modal = document.getElementById('viewModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        document.getElementById('viewModal').style.display = 'none';
    }
});

// EDIT TASK
async function editTask(id) {
    try {
        // Fetch the task data
        const response = await fetch(`${API_URL}/${id}`);
        const result = await response.json();

        if (response.ok) {
            const task = result.task;

            // Populate edit form
            document.getElementById('editTaskId').value = task.id;
            document.getElementById('editTitle').value = task.title;
            document.getElementById('editDescription').value = task.description || '';
            document.getElementById('editStatus').value = task.status;
            document.getElementById('editPriority').value = task.priority;
            document.getElementById('editDueDate').value = task.dueDate || '';
            document.getElementById('editProject').value = task.project || '';
            document.getElementById('editCreatedBy').value = task.createdBy || '';

            // Show edit modal
            document.getElementById('editModal').style.display = 'block';
            document.getElementById('editMessage').className = 'message';
            document.getElementById('editMessage').textContent = '';
        } else {
            showMessage('Failed to load task for editing', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editTaskId').value;
    const taskData = {
        title: document.getElementById('editTitle').value,
        description: document.getElementById('editDescription').value,
        status: document.getElementById('editStatus').value,
        priority: document.getElementById('editPriority').value,
        dueDate: document.getElementById('editDueDate').value || null,
        project: document.getElementById('editProject').value || 'default',
        createdBy: document.getElementById('editCreatedBy').value || 'anonymous'
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();

        if (response.ok) {
            const editMessage = document.getElementById('editMessage');
            editMessage.textContent = 'Task updated successfully! ✅';
            editMessage.className = 'message success';

            setTimeout(() => {
                document.getElementById('editModal').style.display = 'none';
                loadTasks(); // Refresh the list
                showMessage('Task updated successfully! ✅', 'success');
            }, 1000);
        } else {
            const editMessage = document.getElementById('editMessage');
            editMessage.textContent = result.error || 'Failed to update task';
            editMessage.className = 'message error';
        }
    } catch (error) {
        const editMessage = document.getElementById('editMessage');
        editMessage.textContent = 'Error connecting to server';
        editMessage.className = 'message error';
    }
});

// DELETE TASK
let deleteTaskId = null;

function deleteTask(id, title) {
    deleteTaskId = id;
    document.getElementById('deleteTaskTitle').textContent = `"${title}"`;
    document.getElementById('deleteModal').style.display = 'block';
}

// Confirm delete
document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!deleteTaskId) return;

    try {
        const response = await fetch(`${API_URL}/${deleteTaskId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            document.getElementById('deleteModal').style.display = 'none';
            showMessage('Task deleted successfully! 🗑️', 'success');
            loadTasks(); // Refresh the list
            deleteTaskId = null;
        } else {
            showMessage(result.error || 'Failed to delete task', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
});

// Cancel delete
document.getElementById('cancelDeleteBtn').addEventListener('click', () => {
    document.getElementById('deleteModal').style.display = 'none';
    deleteTaskId = null;
});

// Close edit modal
document.getElementById('closeEditModal').addEventListener('click', () => {
    document.getElementById('editModal').style.display = 'none';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    const editModal = document.getElementById('editModal');
    const deleteModal = document.getElementById('deleteModal');
    if (event.target === editModal) {
        editModal.style.display = 'none';
    }
    if (event.target === deleteModal) {
        deleteModal.style.display = 'none';
        deleteTaskId = null;
    }
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        document.getElementById('editModal').style.display = 'none';
        document.getElementById('deleteModal').style.display = 'none';
        deleteTaskId = null;
    }
});