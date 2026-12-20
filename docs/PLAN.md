# PLAN — волны и наряды

Источник: [01-concept.md](01-concept.md). Метод: [../AGENTS.md](../AGENTS.md). Приёмка: [AUDIT.md](AUDIT.md).
Наряды пишет и публикует **Auditor** как issues (`.github/ISSUE_TEMPLATE/naryad.yml`); Agent исполняет.
Статусы: DONE / IN_PROGRESS / PENDING / BLOCKED / NEEDS_INFO (owner-decision) / DEFERRED / MOVED.

## Волны

| Волна | Цель (атомарная) | Статус |
|---|---|---|
| **W00** | Скелет repo: документы, процесс, пин mlog, гейты, валидированное mlog-ядро | DONE |
| **W01** | Auth-поверхность (session_auth MX-004) + реестр садов/растений + age-engine + **local-first PWA** (модель приватности B) | DONE |
| **W02** | Insolation (ShadeMap embed → SunCalc+MapLibre) + soils (SoilGrids + зоны) + age-engine таблицы доз + карточки помощника + calendar/cron + articles corpus + wizard участка | IN_PROGRESS |
| **W03** | Treatment-planner (FRAC/IRAC/PHI guardrails + grants) + protection + pruning T1 + Viber-бот + family grants + weather-предупреждения + voice | PENDING |
| **W04** | Procurement (остатки+рынок+проекция) + market + irrigation wizard/T1 + showcase app-D + hosted demo | PENDING |
| **C** | Infra: hosted multi-tenant (HUK proxy-шард на пользователя, identity вне mlog, TLS, persistent store). S5-домен готов | PENDING |

## Наряды W00 (скелет) — DONE

| Наряд | Содержание | Гейты | Статус |
|---|---|---|---|
| W00-001 | Документы + AGENTS/CONTRIBUTING/SECURITY | G02 | DONE |
| W00-002 | Пин mlog v0.42.0 (SHA256 сверен) | G02,G03 | DONE |
| W00-003 | mlog-ядро: shell + consultant + test-блоки | G02,G03,G04 | DONE |
| W00-004 | CI + naryad-форма + PR-шаблон + Caddyfile + static + data/cards | G01,G02,G03,G04 | DONE |

## Наряды W01 (auth + реестр + PWA) — DONE

| Наряд | Содержание | Гейты | Статус |
|---|---|---|---|
| W01-001 | Домен `agents/garden.mlog`: schema, реестр (сорт/подвой/возраст/формировка), age-engine, append-only журнал, экспорт, grant-удаление. 9 нативных тестов | G02,G03,G04 | DONE (#1) |
| W01-002 | Auth-поверхность `main.mlog`: session_auth (MX-004), middleware, requires=[owner], публичные карточки. Живой прогон 15/15 | G02,G03,G05 | DONE (#2) |
| W01-003 | S5-изоляция домена (owner-scoped SQL, 9/9) — DONE. Облачный tenant-binding **заблокирован платформой 0.42.0** (Hash opaque, нет identity-accessor) → волна **C**. Решение владельца: **B (local-first)** | G02,G03,G04 | DEFERRED→C (#3) |
| W01-004 | Local-first PWA `static/app/`: IndexedDB-реестр, age-engine, пересчёт, экспорт/удаление, offline SW, manifest, доступный UI | G01 | DONE (#4) |
| W01-005 | Wizard участка — перенесён в W02 (сочетается с инсоляцией/грунтами) | G01,G04 | MOVED→W02 (#5) |

## Наряды W02 (инсоляция + грунты + календарь + карточки)

| Наряд | Содержание | Гейты | Статус |
|---|---|---|---|
| W02-001 | Age-engine таблицы доз: data-driven нормы (культура × возраст × формировка × грунт) `data/norms/*.json` + детерминированный пересчёт в `agents/garden.mlog` + нативные тесты | G02,G03,G04 | IN_PROGRESS |
| W02-002 | Calendar/cron: сезонные задачи (BBCH/фенология) + `cron_run` напоминания, детерминированные правила «утренний обход ≤3 дел» + тесты | G02,G03,G04 | PENDING |
| W02-003 | Карточки помощника: расширение библиотеки `data/cards/` (справка+калькулятор+запрос к ИИ), экспертный byline, рендер в каналах | G02,G03,G04 | PENDING |
| W02-004 | Soils: SoilGrids REST (pH/SOC/текстура) + ручные зоны; координаты → внешний сервис под clearance (PII_EGRESS gate) | G02,G03,G05 | PENDING |
| W02-005 | Insolation: ShadeMap embed → свой движок SunCalc+MapLibre (клиент); wizard участка (полигон/ориентация/строения) | G01,G06 | PENDING |
| W02-006 | Articles corpus: структура экспертных статей (byline, источник, версия), seed-корпус | G01 | PENDING |

## Гейты (обязательные проверки на merge-коммите)

| Гейт | Проверка |
|---|---|
| **G01** | `secrets-scan` (gitleaks) — нет секретов/PII |
| **G02** | `mlog check` всех `main.mlog site/*.mlog agents/*.mlog` — семантика OK |
| **G03** | `mlog audit` всех `main.mlog site/*.mlog agents/*.mlog` — security clean |
| **G04** | `mlog test` — нативные test-блоки зелёные |
| **G05** | `serve-probe` — живой `mlog serve` + `tests/serve/auth-probe.mjs` (session_auth/CSRF/role-gate) |
| **G06** | модели (JS/Python) — по мере появления (W02+) |

**Мерж только когда все обязательные гейты зелёные на merge-коммите** (AGENTS.md §6).
Wave-gate: следующая волна ждёт записи приёмки предыдущей ([AUDIT.md](AUDIT.md)).

## Приёмочный сценарий MVP (W01–W03)

«Регистрация → участок → растение → утренний обход → предупреждение о заморозках →
карточка-запрос → схема обработки под guardrails → grant → задача календаря».
На середине принудительно оборвать основной LLM — работа продолжается на детерминированном
тире без потери контекста, Degraded-событие видно, бюджет показан, мерж только на зелёных гейтах.
