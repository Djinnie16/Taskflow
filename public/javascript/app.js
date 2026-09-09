// ======================
// API Endpoints
// ======================
const TASKS_API = 'http://localhost:3000/api/tasks';
const PROJECTS_API = 'http://localhost:3000/api/projects';
const AUTH_API = 'http://localhost:3000/api/auth';
const TEAMS_API = 'http://localhost:3000/api/teams';

// ======================
// AUTH HELPERS
// ======================
function getToken() {
    return localStorage.getItem('token');
}

function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function isLoggedIn() {
    return !!getToken();
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
}

// Automatically adds Authorization header when token exists
function authHeaders(extra = {}) {
    const token = getToken();
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...extra
    };
}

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
        const response = await fetch(PROJECTS_API, {
            headers: authHeaders()
        });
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
// TEAMS
// ======================

async function loadTeams() {
    const teamList = document.getElementById('teamList');
    if (!teamList) return;

    try {
        const response = await fetch(TEAMS_API, {
            headers: authHeaders()
        });
        const result = await response.json();

        if (result.teams && result.teams.length > 0) {
            teamList.innerHTML = result.teams.map(team => {
                const memberCount = team.members ? team.members.length : 0;
                const ownerName = team.owner?.username || team.owner?.email || 'Unknown';

                return `
                    <div class="team-card">
                        <div class="team-header">
                            <h3>${escapeHtml(team.name)}</h3>
                            <span class="member-count">${memberCount} member${memberCount !== 1 ? 's' : ''}</span>
                        </div>
                        <p class="team-description">${escapeHtml(team.description || 'No description')}</p>
                        <div class="team-meta">
                            <span>👤 Owner: ${escapeHtml(ownerName)}</span>
                            <span>📅 ${formatDate(team.createdAt)}</span>
                        </div>
                        <div class="team-actions">
                            <button class="view-btn" onclick="viewTeam('${team.id}')">👁️ View</button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            teamList.innerHTML = '<div class="no-tasks">No teams yet. Create one! 🚀</div>';
        }
    } catch (error) {
        teamList.innerHTML = '<div class="no-tasks" style="color:#dc3545;">Failed to load teams.</div>';
    }
}

async function handleTeamFormSubmit(e) {
    e.preventDefault();

    const teamData = {
        name: document.getElementById('teamName').value.trim(),
        description: document.getElementById('teamDescription').value.trim()
    };

    if (!teamData.name) {
        showMessage('Team name is required', 'error');
        return;
    }

    try {
        const response = await fetch(TEAMS_API, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(teamData)
        });

        const result = await response.json();

        if (response.ok) {
            showMessage('Team created successfully! ✅', 'success');
            e.target.reset();
            setTimeout(() => {
                window.location.href = '/teams';
            }, 1200);
        } else {
            showMessage(result.error || 'Failed to create team', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

async function viewTeam(id) {
    try {
        const response = await fetch(`${TEAMS_API}/${id}`, {
            headers: authHeaders()
        });
        const result = await response.json();

        if (!response.ok) {
            showMessage(result.error || 'Failed to load team', 'error');
            return;
        }

        const team = result.team;

        document.getElementById('viewTeamName').textContent = team.name;
        document.getElementById('viewTeamDescription').textContent = team.description || 'No description';
        document.getElementById('viewTeamOwner').textContent = team.owner?.username || team.owner?.email || 'Unknown';
        document.getElementById('viewTeamCreated').textContent = new Date(team.createdAt).toLocaleString();

        // Members
        const membersEl = document.getElementById('viewTeamMembers');
        if (team.members && team.members.length > 0) {
            membersEl.innerHTML = team.members.map(m => `
                <div class="member-item">
                    <span>${escapeHtml(m.user?.username || m.user?.email || 'Unknown')}</span>
                    <span class="badge role-${m.role}">${m.role}</span>
                </div>
            `).join('');
        } else {
            membersEl.innerHTML = '<div class="no-tasks">No members yet.</div>';
        }

        // Shared projects
        const projectsEl = document.getElementById('viewTeamProjects');
        if (team.sharedProjects && team.sharedProjects.length > 0) {
            projectsEl.innerHTML = team.sharedProjects.map(share => `
                <div class="team-project-item">
                    <strong>${escapeHtml(share.project?.name || 'Unnamed')}</strong>
                    <span class="badge ${share.permission}">${share.permission}</span>
                </div>
            `).join('');
        } else {
            projectsEl.innerHTML = '<div class="no-tasks">No projects shared with this team yet.</div>';
        }

        // Store team id for invite
        document.getElementById('inviteTeamId').value = team.id;
        document.getElementById('viewTeamModal').style.display = 'block';
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Invite form submit
document.getElementById('inviteForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const teamId = document.getElementById('inviteTeamId').value;
    const email = document.getElementById('inviteEmail').value.trim();

    if (!email) return;

    try {
        const response = await fetch(`${TEAMS_API}/${teamId}/invite`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ email })
        });

        const result = await response.json();
        const msgEl = document.getElementById('inviteMessage');

        if (response.ok) {
            msgEl.textContent = 'Invitation sent! ✅';
            msgEl.className = 'message success';
            document.getElementById('inviteEmail').value = '';
            setTimeout(() => {
                document.getElementById('inviteModal').style.display = 'none';
                msgEl.className = 'message';
            }, 1500);
        } else {
            msgEl.textContent = result.error || 'Failed to send invitation';
            msgEl.className = 'message error';
        }
    } catch (error) {
        document.getElementById('inviteMessage').textContent = 'Error connecting to server';
        document.getElementById('inviteMessage').className = 'message error';
    }
});

// Modal open/close helpers
document.getElementById('inviteMemberBtn')?.addEventListener('click', () => {
    document.getElementById('inviteModal').style.display = 'block';
    document.getElementById('inviteMessage').className = 'message';
});

document.getElementById('closeViewTeamModal')?.addEventListener('click', () => {
    document.getElementById('viewTeamModal').style.display = 'none';
});

document.getElementById('closeInviteModal')?.addEventListener('click', () => {
    document.getElementById('inviteModal').style.display = 'none';
});

// Close on outside click / Escape (extend your existing listeners)
window.addEventListener('click', (event) => {
    if (event.target === document.getElementById('viewTeamModal')) {
        document.getElementById('viewTeamModal').style.display = 'none';
    }
    if (event.target === document.getElementById('inviteModal')) {
        document.getElementById('inviteModal').style.display = 'none';
    }
});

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
        createdBy: document.getElementById('createdBy')?.value || getCurrentUser()?.username || 'anonymous'
    };

    try {
        const response = await fetch(TASKS_API, {
            method: 'POST',
            headers: authHeaders(),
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
        const response = await fetch(TASKS_API, {
            headers: authHeaders()
        });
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
        const response = await fetch(`${TASKS_API}/${id}`, {
            headers: authHeaders()
        });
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
        const response = await fetch(`${TASKS_API}/${id}`, {
            headers: authHeaders()
        });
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
            headers: authHeaders(),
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
            method: 'DELETE',
            headers: authHeaders()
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
        const response = await fetch(PROJECTS_API, {
            headers: authHeaders()
        });
        const result = await response.json();

        if (result.projects && result.projects.length > 0) {
            projectList.innerHTML = result.projects.map(project => `
                <div class="project-card">
                    <div class="project-header">
                        <h3>${escapeHtml(project.name)}</h3>
                        <span class="task-count">${project.tasks ? project.tasks.length : 0} tasks</span>
                    </div>
                    <p class="project-description">${escapeHtml(project.description || 'No description')}</p>
                    <div class="project-meta">
                        <span>📅 ${new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="project-actions">
                        <button class="view-btn" onclick="viewProject('${project.id}')">👁️ View</button>
                        <button class="edit-btn" onclick="editProject('${project.id}')">✏️ Edit</button>
                        <button class="delete-btn" onclick="deleteProject('${project.id}', '${escapeHtml(project.name)}')">🗑️ Delete</button>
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
            headers: authHeaders(),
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
            method: 'DELETE',
            headers: authHeaders()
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
// PROJECTS - View & Update (NEW)
// ======================

// View Project Details
async function viewProject(id) {
    try {
        const response = await fetch(`${PROJECTS_API}/${id}`, {
            headers: authHeaders()
        });
        const result = await response.json();

        if (response.ok) {
            const project = result.project;

            // Update the view modal with project details
            document.getElementById('viewProjectName').textContent = project.name || 'Untitled Project';
            document.getElementById('viewProjectDescription').textContent = project.description || 'No description provided';
            document.getElementById('viewProjectCreated').textContent = new Date(project.createdAt).toLocaleString();
            document.getElementById('viewProjectUpdated').textContent = new Date(project.updatedAt).toLocaleString();
            document.getElementById('viewProjectTaskCount').textContent = project.tasks?.length || 0;

            // Display tasks in the project
            displayProjectTasks(project.tasks || []);

            // Store project ID for edit/delete actions from modal
            document.getElementById('viewProjectId').value = project.id;

            document.getElementById('viewProjectModal').style.display = 'block';
        } else {
            showMessage('Failed to load project details', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Display tasks within the project view modal
function displayProjectTasks(tasks) {
    const taskList = document.getElementById('viewProjectTaskList');
    if (!taskList) return;

    if (tasks.length === 0) {
        taskList.innerHTML = '<div class="no-tasks">No tasks in this project yet.</div>';
        return;
    }

    taskList.innerHTML = tasks.map(task => `
        <div class="task-item" style="border-left-color: ${task.status === 'completed' ? '#28a745' : task.status === 'in-progress' ? '#17a2b8' : '#ffc107'}">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0;">${escapeHtml(task.title)}</h3>
                <span class="badge ${task.status}">${task.status || 'pending'}</span>
            </div>
            ${task.description ? `<p style="margin: 5px 0;">${escapeHtml(task.description)}</p>` : ''}
            <div class="meta">
                <span>Priority: <span class="badge ${task.priority}">${task.priority || 'medium'}</span></span>
                ${task.dueDate ? `📅 ${formatDate(task.dueDate)}` : ''}
                ${task.createdBy ? `👤 ${escapeHtml(task.createdBy)}` : ''}
            </div>
        </div>
    `).join('');
}

// Edit Project - Open Modal
async function editProject(id) {
    try {
        const response = await fetch(`${PROJECTS_API}/${id}`, {
            headers: authHeaders()
        });
        const result = await response.json();

        if (response.ok) {
            const project = result.project;

            document.getElementById('editProjectId').value = project.id;
            document.getElementById('editProjectName').value = project.name || '';
            document.getElementById('editProjectDescription').value = project.description || '';

            document.getElementById('editProjectModal').style.display = 'block';
            document.getElementById('editProjectMessage').className = 'message';
            document.getElementById('editProjectMessage').textContent = '';
        } else {
            showMessage('Failed to load project for editing', 'error');
        }
    } catch (error) {
        showMessage('Error connecting to server', 'error');
    }
}

// Edit Project - Submit
document.getElementById('editProjectForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('editProjectId').value;
    const projectData = {
        name: document.getElementById('editProjectName').value.trim(),
        description: document.getElementById('editProjectDescription').value.trim()
    };

    if (!projectData.name) {
        const editMessage = document.getElementById('editProjectMessage');
        editMessage.textContent = 'Project name is required';
        editMessage.className = 'message error';
        return;
    }

    try {
        const response = await fetch(`${PROJECTS_API}/${id}`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(projectData)
        });

        const result = await response.json();
        const editMessage = document.getElementById('editProjectMessage');

        if (response.ok) {
            editMessage.textContent = 'Project updated successfully! ✅';
            editMessage.className = 'message success';

            setTimeout(() => {
                document.getElementById('editProjectModal').style.display = 'none';
                if (document.getElementById('projectList')) {
                    loadProjects();
                }
                showMessage('Project updated successfully! ✅', 'success');
            }, 1000);
        } else {
            editMessage.textContent = result.error || 'Failed to update project';
            editMessage.className = 'message error';
        }
    } catch (error) {
        const editMessage = document.getElementById('editProjectMessage');
        editMessage.textContent = 'Error connecting to server';
        editMessage.className = 'message error';
    }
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

// Project Modal Close Handlers (NEW)
document.getElementById('closeViewProjectModal')?.addEventListener('click', () => {
    document.getElementById('viewProjectModal').style.display = 'none';
});

document.getElementById('closeEditProjectModal')?.addEventListener('click', () => {
    document.getElementById('editProjectModal').style.display = 'none';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    const viewModal = document.getElementById('viewModal');
    const editModal = document.getElementById('editModal');
    const deleteModal = document.getElementById('deleteModal');
    const deleteProjectModal = document.getElementById('deleteProjectModal');
    const viewProjectModal = document.getElementById('viewProjectModal');
    const editProjectModal = document.getElementById('editProjectModal');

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
    if (event.target === viewProjectModal) viewProjectModal.style.display = 'none';
    if (event.target === editProjectModal) editProjectModal.style.display = 'none';
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        document.getElementById('viewModal')?.style && (document.getElementById('viewModal').style.display = 'none');
        document.getElementById('editModal')?.style && (document.getElementById('editModal').style.display = 'none');
        document.getElementById('deleteModal')?.style && (document.getElementById('deleteModal').style.display = 'none');
        document.getElementById('deleteProjectModal')?.style && (document.getElementById('deleteProjectModal').style.display = 'none');
        document.getElementById('viewProjectModal')?.style && (document.getElementById('viewProjectModal').style.display = 'none');
        document.getElementById('editProjectModal')?.style && (document.getElementById('editProjectModal').style.display = 'none');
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