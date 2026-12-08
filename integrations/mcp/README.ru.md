# Подключение агента к PenDoc

[English](README.md)

Локальный адаптер Node.js принимает MCP-запросы через stdio и обращается к REST API PenDoc по HTTPS. Требуется Node.js 22 или новее. До подключения разверните соответствующую версию Edge Function `api`.

1. В каталоге репозитория выполните `npm ci --prefix integrations/mcp`.
2. В PenDoc откройте **Settings → API Tokens**, создайте отдельный токен. Скопируйте базовый URL своего REST API из раздела **Docs → API**.
3. В MCP-клиенте укажите команду запуска из примера ниже и абсолютный путь к файлу. Передайте токен через хранилище секретов клиента или защищённую локальную конфигурацию. Перезапустите клиент.

```json
{
  "mcpServers": {
    "pendoc": {
      "command": "node",
      "args": ["/absolute/path/to/pendoc/integrations/mcp/server.mjs"],
      "env": {
        "PENDOC_API_URL": "https://supabase.example.org/functions/v1/api",
        "PENDOC_API_TOKEN": "<token>"
      }
    }
  }
}
```

Вызовите `list_projects`, затем передайте полученный `project_id` в `list_findings` или `list_reports`. Инструменты возвращают метаданные проектов владельца токена. Для следующей страницы передайте значение `next_offset` как `offset`. Значение null означает конец выборки. По умолчанию выдаются 25 записей, максимум 100.

Чтобы разрешить `add_finding_comment(finding_id, content)`, задайте `PENDOC_ALLOW_COMMENTS=true`. Каждый успешный вызов добавляет один комментарий. По умолчанию инструменты позволяют только чтение. Сам REST-токен сохраняет права своей учётной записи. После отключения интеграции отзовите его в Settings.

При HTTP 401 проверьте токен. При HTTP 404 проверьте версию функции, URL и владельца проекта. HTTP без шифрования поддерживается только на локальном loopback-адресе. Команда `npm test --prefix integrations/mcp` проверяет соединение с локальной тестовой службой.
