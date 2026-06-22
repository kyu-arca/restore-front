export default function TaskList({ tasks, selectedTaskIds, onToggle }) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <label key={task.id} className="task-row">
          <input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => onToggle(task.id)} />
          <span className="tag">{task.category}</span>
          <div className="task-main">
            <b>{task.title}</b>
            <small>{task.description}</small>
          </div>
          <span className={`priority ${task.priority}`}>{task.priority}</span>
        </label>
      ))}
    </div>
  );
}
