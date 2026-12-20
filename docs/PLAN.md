# PLAN — волны и наряды

Источник: [01-concept.md](01-concept.md). Метод: [../AGENTS.md](../AGENTS.md). Приёмка: [AUDIT.md](AUDIT.md).
Наряды пишет и публикует **Auditor** как issues (`.github/ISSUE_TEMPLATE/naryad.yml`); Agent исполняет.
Статусы: DONE / IN_PROGRESS / PENDING / BLOCKED / NEEDS_INFO (owner-decision).

## Волны

| Волна | Цель (атомарная) | Статус |
|---|---|---|
| **W00** | Скелет repo: документы, процесс, пин mlog, гейты, валидированное mlog-ядро (site + consultant + tests) | IN_PROGRESS |
| **W01** | Auth (session_auth, паттерн STAPEL MX-004) + реестр садов/растений (сорт/подвой/возраст/формировка) + модель участка (полигон/ориентация/строения) + PWA-оболочка offline | PENDING |
| **W02** | Insolation (embed ShadeMap → свой движок SunCalc+MapLibre) + soils (SoilGrids + зоны) + age-engine + карточки помощника + calendar/cron + articles corpus | PENDING |
| **W03** | Treatment-planner (FRAC/IRAC/PHI guardrails + grants) + protection + pruning T1 + Viber-бот + family grants + weather-предупреждения (град/заморозки, multi-channel) + voice | PENDING |
| **W04** | Procurement (остатки+рынок+проекция) + market + irrigation wizard/T1 + showcase app-D (both-backend proof) + hosted demo | PENDING |

## Наряды W00 (скелет)

| Наряд | Содержание | Гейты | Статус |
|---|---|---|---|
| W00-001 | Документы: концепция, PLAN, ARCHITECTURE, OWNER_DECISIONS, AUDIT, module-contract, ADR-0001; AGENTS/CONTRIBUTING/SECURITY | G02 | IN_PROGRESS |
| W00-002 | Пин mlog v0.42.0 (`infra/metalogos-pin.json`, SHA256 сверен) + приёмка ядра (по образцу ZAGRIBALKA docs/16) | G02,G03 | PENDING |
| W00-003 | mlog-ядро: `site/main.mlog` (RU/BY/EN shell + server), `agents/consultant.mlog` (детерминированные калькуляторы + карточки + test-блоки) | G02,G03,G04 | DONE (локально зелёное) |
| W00-004 | CI (`.github/workflows/ci.yml`: secrets-scan + mlog check/audit/test), naryad-форма, PR-шаблон, Caddyfile, static (logo+css), data/cards | G01,G02,G03,G04 | IN_PROGRESS |

## Гейты (обязательные проверки на merge-коммите)

| Гейт | Проверка |
|---|---|
| **G01** | `secrets-scan` (gitleaks) — нет секретов/PII |
| **G02** | `mlog check` всех `site/*.mlog`, `agents/*.mlog` — семантика OK |
| **G03** | `mlog audit` всех `site/*.mlog`, `agents/*.mlog` — security clean |
| **G04** | `mlog test` — нативные test-блоки зелёные |
| **G05** | `serve-probe` — живой `mlog serve` + `tests/serve/auth-probe.mjs` (session_auth/CSRF/role-gate) |
| **G06** | модели (JS/Python) — по мере появления (W02+) |

**Мерж только когда все обязательные гейты зелёные на merge-коммите** (AGENTS.md §6).
Wave-gate: следующая волна ждёт записи приёмки предыдущей ([AUDIT.md](AUDIT.md)).

## Приёмочный сценарий MVP (W01–W03)

«Регистрация → участок → растение → утренний обход в Viber → предупреждение о заморозках →
карточка-запрос → схема обработки под guardrails → grant → задача календаря».
На середине принудительно оборвать основной LLM — работа продолжается на детерминированном
тире без потери контекста, Degraded-событие видно, бюджет показан, мерж только на зелёных гейтах.
store in-memory (LIM-SAUTH-1, нужен HMAC_KEY + персистентность);
`db_insert` experimental tier; tenant-binding облачного CRUD не shipped (демо-маршрут owner-gated, без реальных ПДн).

## Гейты (обязательные проверки на merge-коммите)

| Гейт | Проверка |
|---|---|
| **G01** | `secrets-scan` (gitleaks) — нет секретов/PII |
| **G02** | `mlog check` всех `site/*.mlog`, `agents/*.mlog` — семантика OK |
| **G03** | `mlog audit` всех `site/*.mlog`, `agents/*.mlog` — security clean |
| **G04** | `mlog test` — нативные test-блоки зелёные |
| **G05** | модели (JS/Python) — по мере появления (W02+) |

**Мерж только когда все обязательные гейты зелёные на merge-коммите** (AGENTS.md §6).
Wave-gate: следующая волна ждёт записи приёмки предыдущей ([AUDIT.md](AUDIT.md)).

## Приёмочный сценарий MVP (W01–W03)

«Регистрация → участок → растение → утренний обход в Viber → предупреждение о заморозках →
карточка-запрос → схема обработки под guardrails → grant → задача календаря».
На середине принудительно оборвать основной LLM — работа продолжается на детерминированном
тире без потери контекста, Degraded-событие видно, бюджет показан, мерж только на зелёных гейтах.
