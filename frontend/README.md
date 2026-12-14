# Список дел

React-интерфейс для Spring API. Он загружает задачи, добавляет их, меняет названия и удаляет записи.

## Запуск

1. Запустите PostgreSQL и Spring Boot. Если они ещё не запущены, выполните в корне проекта:

   ```sh
   docker compose up -d db
   ./gradlew bootRun
   ```

   API обращается к таблице `todo` с колонками `id` (UUID, первичный ключ) и `title` (текст). Если база новая, создайте таблицу, выполнив в корне проекта:

   ```sh
   docker compose exec db psql -U todo -d todo -c 'CREATE TABLE IF NOT EXISTS todo (id UUID PRIMARY KEY, title TEXT NOT NULL);'
   ```

2. В отдельном терминале из корня проекта запустите фронтенд:

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

3. Откройте адрес из терминала, обычно [http://localhost:5173](http://localhost:5173).

Vite перенаправляет запросы с префиксом `/todo` в Spring Boot по адресу `http://127.0.0.1:8080`. Для другого адреса задайте переменную `TODO_API_TARGET` при запуске Vite.

`npm run build` собирает файлы в `dist/`. Для локальной проверки сборки используйте `npm run preview`. При размещении сборки на сервере направьте запросы `/todo` в Spring Boot через тот же домен.
