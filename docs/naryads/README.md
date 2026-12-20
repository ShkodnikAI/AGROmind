# Наряды — payloads для публикации в issues

Наряды (work orders) пишет и публикует **Auditor** (AGENTS.md §0). Здесь лежат машиночитаемые
payload'ы волн для публикации как GitHub issues через [`scripts/publish_naryads.py`](../../scripts/publish_naryads.py).

| Файл | Волна | Наряды | Статус публикации |
|---|---|---|---|
| [w03.json](w03.json) | W03 — Защита растений и AI-агент | W03-001…008 | опубликованы (#12–#19) |
| [round7.json](round7.json) | W02/W04 — раунд 7 (возраст-адаптивность) | W02-007, W02-008, W04-008 | опубликованы (#20–#22) |

Наряды W00–W02 уже опубликованы как issues #1–#11 (W01 закрыта, W02-001 доставлен).
Детальные карточки (acceptance, зависимости, owner-decisions) — [../ROADMAP.md](../ROADMAP.md).

## Публикация

```bash
# предпросмотр (без сети/токена)
python3 scripts/publish_naryads.py docs/naryads/w03.json --dry-run

# публикация (токен только из env, идемпотентно по title)
GH_TOKEN=... python3 scripts/publish_naryads.py docs/naryads/w03.json
```

Скрипт пропускает issues с уже существующим title (повторный запуск безопасен).
Токен берётся **только из окружения** (`GH_TOKEN`/`GITHUB_TOKEN`), никогда не хранится в repo/чате (S3).
Если GitHub-подключение песочницы не настроено — скрипт печатает инструкцию и ничего не публикует (exit 2).

## Формат payload

```json
{ "repo": "ShkodnikAI/AGROmind", "wave": "W03",
  "issues": [ { "title": "[W03-001] …", "body": "### Волна …", "labels": ["naryad"] } ] }
```

Body повторяет поля шаблона `.github/ISSUE_TEMPLATE/naryad.yml`: Волна, Цель, Step 0, Scope,
Acceptance criteria, Контур, Owner decision (если требуется). Label `naryad` обязателен.
