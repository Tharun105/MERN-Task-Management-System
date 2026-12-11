function formatDueDate(value) {
  if (!value) return 'No due date'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Invalid due date'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function TaskCard({ task, onEdit, onDelete, isDeleting }) {
  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className={`task-status status-${task.status?.toLowerCase().replaceAll(' ', '-')}`}>
          {task.status}
        </span>
        <span className={`task-priority priority-${task.priority?.toLowerCase()}`}>
          {task.priority} priority
        </span>
      </div>
      <h3>{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}
      <p className="task-due-date">Due {formatDueDate(task.dueDate)}</p>
      <div className="task-actions">
        <button type="button" className="button-secondary" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button
          type="button"
          className="button-danger"
          onClick={() => onDelete(task)}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </article>
  )
}

export default TaskCard
