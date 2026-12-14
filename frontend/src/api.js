async function request(path = '', { method = 'GET', title, signal } = {}) {
  const response = await fetch('/todo' + path, {
    method,
    signal,
    ...(title === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    }),
  });

  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }

  if (method !== 'DELETE') {
    return response.json();
  }
}

export const listTodos = (signal) => request('/all', { signal });
export const createTodo = (title) => request('', { method: 'POST', title });
export const updateTodo = (id, title) => request('/' + id, { method: 'PUT', title });
export const deleteTodo = (id) => request('/' + id, { method: 'DELETE' });
