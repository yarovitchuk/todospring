import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createTodo, deleteTodo, listTodos, updateTodo } from './api.js';
import './styles.css';

function ListIcon() {
  return <span className="list-icon" aria-hidden="true"><i /><i /><i /></span>;
}

function App() {
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [edit, setEdit] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    listTodos(controller.signal)
      .then(setTodos)
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [attempt]);

  const unavailable = loading || loadError || saving;

  function retry() {
    setLoadError(false);
    setLoading(true);
    setAttempt((previous) => previous + 1);
  }

  async function save(action, errorMessage) {
    setSaving(true);
    setMessage('');
    try {
      await action();
    } catch {
      setMessage(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  function add(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (unavailable || !title) return;

    save(async () => {
      const todo = await createTodo(title);
      setTodos((previous) => [todo, ...previous]);
      setNewTitle('');
    }, 'Не удалось добавить задачу. Попробуйте ещё раз.');
  }

  function rename(event) {
    event.preventDefault();
    const title = edit.title.trim();
    if (unavailable || !title) return;

    save(async () => {
      const updated = await updateTodo(edit.id, title);
      setTodos((previous) => previous.map((todo) => todo.id === updated.id ? updated : todo));
      setEdit(null);
    }, 'Не удалось сохранить название. Попробуйте ещё раз.');
  }

  function remove(id) {
    if (unavailable) return;

    save(async () => {
      await deleteTodo(id);
      setTodos((previous) => previous.filter((todo) => todo.id !== id));
    }, 'Не удалось удалить задачу. Попробуйте ещё раз.');
  }

  return (
    <>
      <header className="app-header">
        <div className="frame brand"><ListIcon /> Todo Web</div>
      </header>

      <main className="frame workspace">
        <h1>Мои задачи</h1>
        <form className="add-form" onSubmit={add}>
          <label className="sr-only" htmlFor="new-title">Название новой задачи</label>
          <input
            id="new-title"
            placeholder="Что нужно сделать?"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            disabled={unavailable}
            required
          />
          <button className="primary" type="submit" disabled={unavailable || !newTitle.trim()}>
            <span aria-hidden="true">+</span> Добавить
          </button>
        </form>

        {message && <p className="error" role="alert">{message}</p>}

        <section className="tasks" aria-labelledby="tasks-heading">
          <div className="section-heading">
            <h2 id="tasks-heading">Все задачи</h2>
            {!loading && !loadError && (
              <span className="count" aria-label={'Количество задач: ' + todos.length}>
                {todos.length}
              </span>
            )}
          </div>

          {loading && <p className="notice" role="status">Загружаем задачи…</p>}
          {loadError && (
            <div className="notice">
              <p className="error" role="alert">Не удалось загрузить задачи. Проверьте, запущен ли Spring Boot.</p>
              <button type="button" onClick={retry}>Повторить</button>
            </div>
          )}
          {!loading && !loadError && todos.length === 0 && (
            <div className="notice empty-state">
              <ListIcon />
              <p>Задач пока нет</p>
            </div>
          )}

          {todos.length > 0 && (
            <ul className="task-list">
              {todos.map((todo) => (
                <li key={todo.id} className="task">
                  {edit?.id === todo.id ? (
                    <form className="edit-form" onSubmit={rename}>
                      <input
                        aria-label="Новое название задачи"
                        value={edit.title}
                        onChange={(event) => setEdit({ ...edit, title: event.target.value })}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape' && !saving) setEdit(null);
                        }}
                        autoFocus
                        disabled={saving}
                        required
                      />
                      <div className="actions">
                        <button className="primary" type="submit" disabled={saving || !edit.title.trim()}>
                          Сохранить
                        </button>
                        <button type="button" onClick={() => setEdit(null)} disabled={saving}>Отмена</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <span className="task-title">{todo.title}</span>
                      <div className="actions">
                        <button
                          type="button"
                          onClick={() => setEdit({ id: todo.id, title: todo.title })}
                          disabled={unavailable}
                          aria-label={'Переименовать задачу «' + todo.title + '»'}
                        >
                          Изменить
                        </button>
                        <button
                          className="danger"
                          type="button"
                          onClick={() => remove(todo.id)}
                          disabled={unavailable}
                          aria-label={'Удалить задачу «' + todo.title + '»'}
                        >
                          Удалить
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
