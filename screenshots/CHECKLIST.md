# Screenshot Capture Checklist

Capture actual Postman and MongoDB Compass screenshots (against `http://localhost:5050`) and save them in this `screenshots/` folder using meaningful filenames (e.g., `01-server-running.png`, `02-create-task-201.png`, etc.):

## Available Screenshots

- `Screenshot 2026-12-27 at 5.33.52 PM.png`

## Capture Checklist

- [x] Postman API testing screenshot captured (`Screenshot 2026-12-27 at 5.33.52 PM.png`)
- [ ] Server running successfully (terminal output)
- [ ] Create task – `201`
- [ ] Retrieve all tasks – `200`
- [ ] Retrieve single task – `200`
- [ ] Update task – `200`
- [ ] Delete task – `200`
- [ ] Status filtering (`?status=Pending`)
- [ ] Priority filtering (`?priority=High`)
- [ ] Search results (`?search=...`)
- [ ] Sorting (`?sort=dueDate`)
- [ ] Task statistics (`/api/tasks/stats`)
- [ ] Pagination (`?page=1&limit=10`)
- [ ] Overdue tasks (`/api/tasks/overdue`)
- [ ] Validation error – `400`
- [ ] Task not found – `404`
- [ ] MongoDB Compass database records (`task_management.tasks`), if Compass is available
