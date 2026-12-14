package ru.university.todoweb14.service;


import org.springframework.stereotype.Service;
import ru.university.todoweb14.api.CreateTodoRequest;
import ru.university.todoweb14.api.UpdateTodoRequest;
import ru.university.todoweb14.exception.TodoNotFoundException;
import ru.university.todoweb14.exception.TodoTitleException;
import ru.university.todoweb14.model.Todo;
import ru.university.todoweb14.repository.TodoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;


@Service
public class TodoService {

    private final TodoRepository todoRepository;

    public TodoService(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    public Todo create(CreateTodoRequest request) {
        if (request.getTitle().isBlank()) {
            throw new TodoTitleException();
        }

        var todo = new Todo(UUID.randomUUID(), request.getTitle());

        return todoRepository.create(todo);
    }

    public Todo update(UUID id, UpdateTodoRequest request) {
        if (request.getTitle().isBlank()) {
            throw new TodoTitleException();
        }

        return todoRepository.getById(id)
                .map(todo -> {
                    todo.setTitle(request.getTitle());
                    return todoRepository.update(todo);
                })
                .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public void deleteById(UUID id) {
        todoRepository.getById(id)
                .map(todo -> todoRepository.delete(id))
                .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public Optional<Todo> getById(UUID id) {
        return todoRepository.getById(id);
    }

    public List<Todo> getAll() {
        return todoRepository.getAll();
    }
}
