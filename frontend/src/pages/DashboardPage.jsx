import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client.js'
import TaskCard from '../components/TaskCard.jsx'
import TaskForm from '../components/TaskForm.jsx'
import { useAuth } from '../context/useAuth.js'

function responseMessage(error, fallback) {
  return error.response?.data?.message || fallback
}

function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingTaskId, setDeletingTaskId] = useState(null)
  const [editingTask, setEditingTask] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let isCurrent = true

    apiClient.get('/tasks')
      .then(({ data }) => {
        if (isCurrent) setTasks(Array.isArray(data.tasks) ? data.tasks : [])
      })
      .catch((error) => {
        if (isCurrent) setErrorMessage(responseMessage(error, 'Could not load your tasks.'))
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const saveTask = async (values) => {
    setIsSaving(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      if (editingTask) {
        const { data } = await apiClient.put(`/tasks/${editingTask._id}`, values)
        setTasks((current) => current.map((task) => (task._id === data.task._id ? data.task : task)))
        setSuccessMessage('Task updated successfully.')
        setEditingTask(null)
      } else {
        const { data } = await apiClient.post('/tasks', values)
        setTasks((current) => [data.task, ...current])
        setSuccessMessage('Task created successfully.')
      }
    } catch (error) {
      setErrorMessage(responseMessage(error, 'Could not save this task. Please try again.'))
    } finally {
      setIsSaving(false)
    }
  }

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return

    setDeletingTaskId(task._id)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await apiClient.delete(`/tasks/${task._id}`)
      setTasks((current) => current.filter((item) => item._id !== task._id))
      setSuccessMessage('Task deleted.')
      if (editingTask?._id === task._id) setEditingTask(null)
    } catch (error) {
      setErrorMessage(responseMessage(error, 'Could not delete this task. Please try again.'))
    } finally {
      setDeletingTaskId(null)
    }
  }

  const completedCount = tasks.filter((task) => task.status === 'Completed').length

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <a className="brand" href="/" aria-label="TaskFlow home">TaskFlow<span>.</span></a>
        <div className="header-user">
          <span className="user-greeting">Hello, {user?.name || 'there'}</span>
          <button type="button" className="button-secondary" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="dashboard-intro">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Make today count.</h1>
            <p>Keep your priorities clear and your momentum going.</p>
          </div>
          <div className="task-summary" aria-label={`${completedCount} of ${tasks.length} tasks completed`}>
            <strong>{completedCount}<span>/{tasks.length}</span></strong>
            <span>tasks completed</span>
          </div>
        </section>

        {(errorMessage || successMessage) && (
          <div className={errorMessage ? 'error-message' : 'success-message'} role={errorMessage ? 'alert' : 'status'}>
            {errorMessage || successMessage}
          </div>
        )}

        <div className="dashboard-grid">
          <section className="panel task-editor" aria-labelledby="task-form-heading">
            <div className="panel-heading">
              <p className="eyebrow">{editingTask ? 'EDIT TASK' : 'NEW TASK'}</p>
              <h2 id="task-form-heading">{editingTask ? 'Update your task' : 'Add a task'}</h2>
            </div>
            <TaskForm
              key={editingTask?._id || 'new-task'}
              task={editingTask}
              onSubmit={saveTask}
              onCancel={editingTask ? () => setEditingTask(null) : undefined}
              isSaving={isSaving}
            />
          </section>

          <section className="task-list-section" aria-labelledby="task-list-heading">
            <div className="task-list-heading">
              <div>
                <p className="eyebrow">STAY ON TRACK</p>
                <h2 id="task-list-heading">Your tasks</h2>
              </div>
              <span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
            </div>

            {isLoading ? (
              <div className="loading-state" role="status"><span className="spinner" />Loading your tasks…</div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✓</span>
                <h3>A clear start</h3>
                <p>No tasks yet. Add one to get your day moving.</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={setEditingTask}
                    onDelete={deleteTask}
                    isDeleting={deletingTaskId === task._id}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

export default DashboardPage
