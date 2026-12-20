# ARCHITECTURE

Полная концепция: [01-concept.md](01-concept.md) (§2–3, §11–13). Здесь — рабочий срез.

## Канал-агностичное ядро

```
Каналы (адаптеры): Viber-бот (primary) · PWA (визуальный двойник) · Telegram · SMS (critical fallback) · Web Push
        │
        ▼
Agent-core (mlog): consultant + learnable patterns + guardrails + typed memory + grants
        │                         │
        ▼                         ▼
Детерминированное ядро        LLM-лестница (ModelRouter, паттерн STAPEL)
(калькуляторы, справочники,   Тир 0 Ollama → Тир 1 облако (vision/text) → Тир 2 детерминизм
 правила, age-engine)         каждый спуск = Degraded(t) → UI-баннер (loud)
        │
        ▼
Хранение: typed memory (SQLite, шард на пользователя) + фото (диск пользователя) + журнал событий
```

- Ядро не знает канала; каналы — сменные адаптеры (как железо автополива).
- Данные у пользователя = владение: экспорт/удаление/default-deny grants. Hosted: mlog serve на K8s владельца (паттерн HUK), session_auth (STAPEL MX-004).
- Family grants: owner (родитель) / admin (дети) / viewer; удалённый мониторинг.

## Модель данных (журнал — источник правды)

`garden · plant (сорт/подвой/возраст/формировка) · event (append-only журнал) · task · photo (side: N/NE/…) · plot · structure · soil_zone · bed · product (д.в./FRAC/IRAC/PHI/остаток) · treatment · irrig_zone · article · memory`

Сады/растения/задачи — проекции журнала. Синхронизация событий (LWW + идемпотентность по id, наследие v4.0).

## Treatment-planner (флагман безопасности)

LLM предлагает схему (tainted) → детерминированная валидация (FRAC/IRAC ротация, PHI vs уборка,
макс кратность, доза=f(age-engine,грунт), баковые смеси, погодное окно, класс пчёл, наличие, регистрация)
→ нарушение = громкий отказ → grant владельца → задачи календаря + резервирование остатков.
**Authority: регламент/этикетка/Госкаталог > LLM.** Резистентность — темпоральное ограничение по журналу (typed memory).

## Модули

Контракт: [module-contract.md](module-contract.md). Реестр: niwaki, advisor, calendar, insolation, soils, beds,
protection, treatment-planner, inventory-pro, procurement, irrigation, articles, assistant-cards, family, market, voice, mcp, telegram.
Каждый модуль = знания + паттерны + UI-слот + карточки + e2e-оракул; ядро не переписывается.

## Структура repo (паттерн tega-platform)

`site/` (mlog serve routes) · `agents/` (consultant) · `templates/` · `data/cards/` · `static/` · `tests/` · `docs/` · `infra/` · `deploy/` · `.github/`.

## Пин и parity

`infra/metalogos-pin.json` (v0.42.0, SHA256). Бамп — наряд с parity-доказательством TW↔VM.
CI offline-only; живые провайдеры — ручные прогоны. e2e-оракулы: нативные `mlog test` + `.expected` (паттерн metalogos-examples).
