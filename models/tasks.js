class Task {
    constructor({ title, description, status, priority, dueDate, project, createdBy }) {
        this.id = Date.now().toString();
        this.title = title;
        this.description = description || '';
        this.status = status || 'pending';
        this.priority = priority || 'medium';
        this.dueDate = dueDate || null;
        this.project = project || 'default';
        this.createdBy = createdBy || 'user';
        this.createdAt = new Date().toISOString();
        this.updatedAt = new Date().toISOString();
    }

    //Validation Method
    validate() {
        if (!this.title || this.title.trim() === '') {
            throw new Error("Title is required");
        }

        const validStatuses = ['pending', 'in-progress', 'completed'];
        if (!validStatuses.includes(this.status)) {
            throw new Error("Invalid status");
        }

        const validPriorities = ['high', 'medium', 'low'];
        if (!validPriorities.includes(this.priority)) {
            throw new Error("Invalid priority");
        }
        return true;
    }

    //Convert to plain object for storage
    toJSON() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            status: this.status,
            priority: this.priority,
            dueDate: this.dueDate,
            project: this.project,
            createdBy: this.createdBy,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        }
    }


}


module.exports = Task;