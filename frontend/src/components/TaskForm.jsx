import { useState } from 'react'

const EMPTY_TASK = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
}

function toDateInputValue(value) {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function TaskForm({ task, onSubmit, onCancel, isSaving }) {
  const [values, setValues] = useState(() => {
    if (!task) return EMPTY_TASK
    return {
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'Pending',
        priority: task.priority || 'Medium',
        dueDate: toDateInputValue(task.dueDate),
    }
  })

  const updateField = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({ ...values, dueDate: values.dueDate || null })
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label htmlFor="task-title">Title</label>
      <input
        id="task-title"
        name="title"
        value={values.title}
        onChange={updateField}
        maxLength={120}
        placeholder="What needs to get done?"
        required
      />
      <label htmlFor="task-description">Description</label>
      <textarea
        id="task-description"
        name="description"
        value={values.description}
        onChange={updateField}
        rows={3}
        placeholder="Add a few details (optional)"
      />
      {task && (
        <div className="form-row">
          <div>
            <label htmlFor="task-status">Status</label>
            <select id="task-status" name="status" value={values.status} onChange={updateField}>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" name="priority" value={values.priority} onChange={updateField}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div>
            <label htmlFor="task-due-date">Due date</label>
            <input id="task-due-date" name="dueDate" type="date" value={values.dueDate} onChange={updateField} />
          </div>
        </div>
      )}
      {!task && (
        <div className="form-row">
          <div>
            <label htmlFor="new-task-priority">Priority</label>
            <select id="new-task-priority" name="priority" value={values.priority} onChange={updateField}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div>
            <label htmlFor="new-task-due-date">Due date</label>
            <input id="new-task-due-date" name="dueDate" type="date" value={values.dueDate} onChange={updateField} />
          </div>
        </div>
      )}
      <div className="form-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : task ? 'Save changes' : 'Add task'}
        </button>
        {onCancel && (
          <button type="button" className="button-secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default TaskForm
