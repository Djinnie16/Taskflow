// ======================
// API Endpoints
// ======================
const TASKS_API = 'http://localhost:3000/api/tasks';
const PROJECTS_API = 'http://localhost:3000/api/projects';

// ======================
// Helper Functions
// ======================
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

function showMessage(text, type = 'success') {
    const messageEl = document.getElementById('message');
    if (!messageEl) return;

    messageEl.textContent = text;
    messageEl.className = `message ${type}`;

    setTimeout(() => {
        messageEl.className = 'message';
        messageEl.textContent = '';
    }, 5000);
}

// ======================
// Load Projects into any <select>
// ======================
async function loadProjectsIntoSelect(selectId, selectedProjectId = null) {
    const select = document.getElementById(selectId);
    if (!select) return;

    // Reset options
    select.innerHTML = '<option value="">-- No Project --</option>';

    try {
        const response = await fetch(PROJECTS_API);
        const result = await response.json();

        if (result.projects && result.projects.length > 0) {
            result.projects.forEach(project => {
                const option = document.createElement('option');
                option.value = project.id;
                option.textContent = project.name;

                if (selectedProjectId && project.id === selectedProjectId) {
                    option.selected = true;
                }

                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load projects into select:', error);
    }
}

// ======================
// TASKS
// ======================

// Create Task
async function handleFormSubmit(e) {
    e.preventDefault();

    const taskData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        status: document.getElementById('status').value,
        priority: document.getElementById('priority').value,
        dueDate: document.getElementById('dueDate').value || null,
        projectId: document.getElementById('projectId').value || null,
        createdBy: document.getElementById('createdBy').value || 'anonymous'
    };

    try {
        const response = await fetch(TASKS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();

        if (response.ok) {
            showMessage('Task created successfully! ✅', 'success');
            e.target.reset();
            setTimeout(() => {
                window.location.href = '/tasks';
            }, 1200);
        } else {
            showMessage(result.error || 'Failed to create task', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Load & Display Tasks
async function loadTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    try {
        const response = await fetch(TASKS_API);
        const result = await response.json();

        if (result.tasks && result.tasks.length > 0) {
            taskList.innerHTML = result.tasks.map(task => {
                const projectName = task.project?.name || task.project || 'No Project';

                return `
                    <div class="task-item">
                        <h3>${escapeHtml(task.title)}</h3>
                        <p>${escapeHtml(task.description || 'No description')}</p>
                        <div class="meta">
                            <span class="badge ${task.priority}">${task.priority}</span>
                            <span class="badge ${task.status}">${task.status}</span>
                            ${task.dueDate ? `📅 ${formatDate(task.dueDate)}` : ''}
                            <span>📁 ${escapeHtml(projectName)}</span>
                            ${task.createdBy ? `👤 ${escapeHtml(task.createdBy)}` : ''}
                        </div>
                        <div class="actions">
                            <button class="view-btn" onclick="viewTask('${task.id}')">👁️ View</button>
                            <button class="edit-btn" onclick="editTask('${task.id}')">✏️ Edit</button>
                            <button class="delete-btn" onclick="deleteTask('${task.id}', '${escapeHtml(task.title)}')">🗑️ Delete</button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            taskList.innerHTML = '<div class="no-tasks">No tasks yet. Create one! 🚀</div>';
        }
    } catch (error) {
        taskList.innerHTML = '<div class="no-tasks" style="color:#dc3545;">Failed to load tasks.</div>';
    }
}

// View Task
async function viewTask(id) {
    try {
        const response = await fetch(`${TASKS_API}/${id}`);
        const result = await response.json();

        if (response.ok) {
            const task = result.task;
            const projectName = task.project?.name || task.project || 'No Project';

            document.getElementById('viewTitle').textContent = task.title;
            document.getElementById('viewDescription').textContent = task.description || 'No description provided';
            document.getElementById('viewStatus').innerHTML = `<span class="badge ${task.status}">${task.status}</span>`;
            document.getElementById('viewPriority').innerHTML = `<span class="badge ${task.priority}">${task.priority}</span>`;
            document.getElementById('viewDueDate').textContent = task.dueDate ? formatDate(task.dueDate) : 'Not set';
            document.getElementById('viewProject').textContent = projectName;
            document.getElementById('viewCreatedBy').textContent = task.createdBy || 'Anonymous';
            document.getElementById('viewCreatedAt').textContent = new Date(task.createdAt).toLocaleString();
            document.getElementById('viewUpdatedAt').textContent = new Date(task.updatedAt).toLocaleString();

            document.getElementById('viewModal').style.display = 'block';
        } else {
            showMessage('Failed to load task details', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Edit Task - Open Modal
async function editTask(id) {
    try {
        const response = await fetch(`${TASKS_API}/${id}`);
        const result = await response.json();

        if (response.ok) {
            const task = result.task;

            document.getElementById('editTaskId').value = task.id;
            document.getElementById('editTitle').value = task.title;
            document.getElementById('editDescription').value = task.description || '';
            document.getElementById('editStatus').value = task.status;
            document.getElementById('editPriority').value = task.priority;
            document.getElementById('editDueDate').value = task.dueDate || '';
            document.getElementById('editCreatedBy').value = task.createdBy || '';

            // Load projects and pre-select current one
            const currentProjectId = task.project?.id || task.projectId || null;
            await loadProjectsIntoSelect('editProjectId', currentProjectId);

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

// Edit Task - Submit
document.getElementById('editForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editTaskId').value;

    const taskData = {
        title: document.getElementById('editTitle').value,
        description: document.getElementById('editDescription').value,
        status: document.getElementById('editStatus').value,
        priority: document.getElementById('editPriority').value,
        dueDate: document.getElementById('editDueDate').value || null,
        projectId: document.getElementById('editProjectId').value || null,
        createdBy: document.getElementById('editCreatedBy').value || 'anonymous'
    };

    try {
        const response = await fetch(`${TASKS_API}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });

        const result = await response.json();
        const editMessage = document.getElementById('editMessage');

        if (response.ok) {
            editMessage.textContent = 'Task updated successfully! ✅';
            editMessage.className = 'message success';

            setTimeout(() => {
                document.getElementById('editModal').style.display = 'none';
                loadTasks();
                showMessage('Task updated successfully! ✅', 'success');
            }, 1000);
        } else {
            editMessage.textContent = result.error || 'Failed to update task';
            editMessage.className = 'message error';
        }
    } catch (error) {
        const editMessage = document.getElementById('editMessage');
        editMessage.textContent = 'Error connecting to server';
        editMessage.className = 'message error';
    }
});

// Delete Task
let deleteTaskId = null;

function deleteTask(id, title) {
    deleteTaskId = id;
    document.getElementById('deleteTaskTitle').textContent = `"${title}"`;
    document.getElementById('deleteModal').style.display = 'block';
}

document.getElementById('confirmDeleteBtn')?.addEventListener('click', async () => {
    if (!deleteTaskId) return;

    try {
        const response = await fetch(`${TASKS_API}/${deleteTaskId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (response.ok) {
            document.getElementById('deleteModal').style.display = 'none';
            showMessage('Task deleted successfully! 🗑️', 'success');
            loadTasks();
            deleteTaskId = null;
        } else {
            showMessage(result.error || 'Failed to delete task', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
});

document.getElementById('cancelDeleteBtn')?.addEventListener('click', () => {
    document.getElementById('deleteModal').style.display = 'none';
    deleteTaskId = null;
});

// ======================
// PROJECTS
// ======================

async function loadProjects() {
    const projectList = document.getElementById('projectList');
    if (!projectList) return;

    try {
        const response = await fetch(PROJECTS_API);
        const result = await response.json();

        if (result.projects && result.projects.length > 0) {
            projectList.innerHTML = result.projects.map(project => `
                <div class="task-item">
                    <h3>${escapeHtml(project.name)}</h3>
                    <p>${escapeHtml(project.description || 'No description')}</p>
                    <div class="meta">
                        <span>📁 ${project.tasks ? project.tasks.length : 0} tasks</span>
                        <span>🕒 ${new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="actions">
                        <button class="delete-btn" onclick="deleteProject('${project.id}', '${escapeHtml(project.name)}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            `).join('');
        } else {
            projectList.innerHTML = '<div class="no-tasks">No projects yet. Create one! 🚀</div>';
        }
    } catch (error) {
        projectList.innerHTML = '<div class="no-tasks" style="color:#dc3545;">Failed to load projects.</div>';
    }
}

async function handleProjectFormSubmit(e) {
    e.preventDefault();

    const projectData = {
        name: document.getElementById('projectName').value,
        description: document.getElementById('projectDescription').value
    };

    try {
        const response = await fetch(PROJECTS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });

        const result = await response.json();

        if (response.ok) {
            showMessage('Project created successfully! ✅', 'success');
            e.target.reset();
            setTimeout(() => {
                window.location.href = '/projects';
            }, 1200);
        } else {
            showMessage(result.error || 'Failed to create project', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Delete Project
let deleteProjectId = null;

function deleteProject(id, name) {
    deleteProjectId = id;
    document.getElementById('deleteProjectName').textContent = `"${name}"`;
    document.getElementById('deleteProjectModal').style.display = 'block';
}

document.getElementById('confirmDeleteProjectBtn')?.addEventListener('click', async () => {
    if (!deleteProjectId) return;

    try {
        const response = await fetch(`${PROJECTS_API}/${deleteProjectId}`, {
            method: 'DELETE'
        });
        const result = await response.json();

        if (response.ok) {
            document.getElementById('deleteProjectModal').style.display = 'none';
            showMessage('Project deleted successfully! 🗑️', 'success');
            loadProjects();
            deleteProjectId = null;
        } else {
            showMessage(result.error || 'Failed to delete project', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
});

document.getElementById('cancelDeleteProjectBtn')?.addEventListener('click', () => {
    document.getElementById('deleteProjectModal').style.display = 'none';
    deleteProjectId = null;
});

// ======================
// Modal Close Handlers
// ======================
document.getElementById('closeViewModal')?.addEventListener('click', () => {
    document.getElementById('viewModal').style.display = 'none';
});

document.getElementById('closeEditModal')?.addEventListener('click', () => {
    document.getElementById('editModal').style.display = 'none';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    const viewModal = document.getElementById('viewModal');
    const editModal = document.getElementById('editModal');
    const deleteModal = document.getElementById('deleteModal');
    const deleteProjectModal = document.getElementById('deleteProjectModal');

    if (event.target === viewModal) viewModal.style.display = 'none';
    if (event.target === editModal) editModal.style.display = 'none';
    if (event.target === deleteModal) {
        deleteModal.style.display = 'none';
        deleteTaskId = null;
    }
    if (event.target === deleteProjectModal) {
        deleteProjectModal.style.display = 'none';
        deleteProjectId = null;
    }
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        document.getElementById('viewModal')?.style && (document.getElementById('viewModal').style.display = 'none');
        document.getElementById('editModal')?.style && (document.getElementById('editModal').style.display = 'none');
        document.getElementById('deleteModal')?.style && (document.getElementById('deleteModal').style.display = 'none');
        document.getElementById('deleteProjectModal')?.style && (document.getElementById('deleteProjectModal').style.display = 'none');
        deleteTaskId = null;
        deleteProjectId = null;
    }
});

// ======================
// Initialize on Page Load
// ======================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Task Manager JS loaded');

    // Forms
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        taskForm.addEventListener('submit', handleFormSubmit);
        loadProjectsIntoSelect('projectId'); // Load projects for Create Task page
    }

    const projectForm = document.getElementById('projectForm');
    if (projectForm) {
        projectForm.addEventListener('submit', handleProjectFormSubmit);
    }

    // Lists
    if (document.getElementById('taskList')) {
        loadTasks();
    }

    if (document.getElementById('projectList')) {
        loadProjects();
    }
});