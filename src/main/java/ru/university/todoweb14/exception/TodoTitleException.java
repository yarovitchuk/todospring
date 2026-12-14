package ru.university.todoweb14.exception;

public class TodoTitleException extends BusinessException {
    public TodoTitleException() {
        super("Title is blank");
    }
}
