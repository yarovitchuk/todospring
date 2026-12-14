package ru.university.todoweb14.repository;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;
import ru.university.todoweb14.model.Todo;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Repository
public class TodoRepositoryImpl implements TodoRepository {

    private final NamedParameterJdbcTemplate jdbcTemplate;

    public TodoRepositoryImpl(NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Todo> rowMapper = (rs, rowNum) -> new Todo(
            rs.getObject("id", UUID.class),
            rs.getString("title")
    );

    @Override
    public List<Todo> getAll() {
        var sql = """
                SELECT t.id, t.title
                FROM todo t
                """;

        return jdbcTemplate.query(sql, rowMapper);
    }

    @Override
    public Todo create(Todo todo) {
        var sql = """
                INSERT INTO todo (id, title)
                VALUES (:id::UUID, :title);
                """;

        var params = Map.of("id", todo.getId(), "title", todo.getTitle());
        jdbcTemplate.update(sql, params);
        return todo;
    }

    @Override
    public Todo update(Todo todo) {
        var sql = """
                UPDATE todo
                SET title = :title
                WHERE id = :id::UUID
                """;

        var params = Map.of("id", todo.getId(), "title", todo.getTitle());
        jdbcTemplate.update(sql, params);
        return todo;
    }

    @Override
    public boolean delete(UUID id) {
        var sql = """
                DELETE FROM todo
                WHERE id = :id::UUID
                """;

        var rows = jdbcTemplate.update(sql, Map.of("id", id));
        return rows > 0;
    }

    @Override
    public Optional<Todo> getById(UUID id) {
        var sql = """
                SELECT t.id, t.title
                FROM todo t
                WHERE t.id = :id::UUID
                """;


        return jdbcTemplate.query(sql, Map.of("id", id), rowMapper)
                .stream().findAny();
    }


}
