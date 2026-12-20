# PLAN — волны и наряды (живой трекер)

Источник: [01-concept.md](01-concept.md). **Подробная декомпозиция: [ROADMAP.md](ROADMAP.md)** (acceptance-критерии,
зависимости, owner-decisions по каждому наряду). Метод: [../AGENTS.md](../AGENTS.md). Приёмка: [AUDIT.md](AUDIT.md).
Наряды пишет и публикует **Auditor** как issues (`.github/ISSUE_TEMPLATE/naryad.yml`); Agent исполняет.
Статусы: DONE / IN_PROGRESS / PENDING / BLOCKED / NEEDS_INFO (owner-decision) / DEFERRED / MOVED.

## Волны

| Волна | Цель (атомарная) | Статус |
|---|---|---|
| **W00** | Скелет repo: документы, процесс, пин mlog, гейты, валидированное mlog-ядро | DONE |
| **W01** | Auth-поверхность (session_auth MX-004) + реестр садов/растений + age-engine + **local-first PWA** (модель приватности B) | DONE |
| **W02** | Двойник участка — среда и знания: таблицы доз + calendar/cron + карточки + soils + insolation + wizard участка + articles + **годовой план ухода (под возраст)** + **возраст-адаптивная персонализация** | IN_PROGRESS (1/8) |
| **W03** | Защита растений и AI-агент: protection + реестр препаратов + treatment-planner (guardrails + LLM-tier) + inventory-pro + обрезка T1 + advisor-лестница + резистентность | PENDING (наряды #12–#19) |
| **W04** | Проактивный помощник и каналы: погода/алерты + утренний обход + **прогноз на 10 дней → действия (растение+грунт, W04-008)** + Viber-бот + family grants + voice + адаптеры каналов | PENDING |
| **W05** | Закупки, автополив, рынок: procurement-симуляция сезона + market BY + irrigation wizard/T1/T2 | PENDING |
| **W06** | Платформа и showcase: реестр модулей + контракт + Niwaki Harmony + MCP + app-D (TW↔VM parity) + hosted demo | PENDING |
| **C** | Infra: hosted multi-tenant (HUK proxy-шард на пользователя, identity вне mlog, TLS, persistent store, K8s). S5-домен готов | PENDING |
| **R** | Research (P3): обрезка T2 (3D) + irrigation T3 (ET0) + vision-валидация + voice production | P3 |

Детальные карточки нарядов W03–W06, C, R — в [ROADMAP.md](ROADMAP.md).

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
| W01-001 | Домен `agents/garden.mlog`: schema, реестр (сорт/подвой/возраст/формировка), age-engine, append-only журнал, экспорт, grant-удаление | G02,G03,G04 | DONE (#1) |
| W01-002 | Auth-поверхность `main.mlog`: session_auth (MX-004), middleware, requires=[owner], публичные карточки. Живой прогон 15/15 | G02,G03,G05 | DONE (#2) |
| W01-003 | S5-изоляция домена (owner-scoped SQL) — DONE. Облачный tenant-binding **заблокирован платформой 0.42.0** → волна **C**. Решение владельца: **B (local-first)** | G02,G03,G04 | DEFERRED→C (#3) |
| W01-004 | Local-first PWA `static/app/`: IndexedDB-реестр, age-engine, пересчёт, экспорт/удаление, offline SW, manifest, доступный UI | G01 | DONE (#4) |
| W01-005 | Wizard участка — перенесён в W02 (сочетается с инсоляцией/грунтами) | G01,G04 | MOVED→W02 (#5) |

## Наряды W02 (среда и знания) — IN_PROGRESS

| Наряд | Содержание | Гейты | Статус |
|---|---|---|---|
| W02-001 | Таблицы доз: data-driven нормы (культура × возраст × формировка × грунт) `data/norms/*.json` + `DoseFor` + drift-check. 13/13 | G02,G03,G04 | DONE (#6) |
| W02-002 | Calendar/cron: сезонные задачи (BBCH/фенология) + `cron_run` напоминания + «утренний обход ≤3 дел» + тесты | G02,G03,G04 | PENDING (#7) |
| W02-003 | Карточки помощника: расширение `data/cards/` (справка+калькулятор+запрос к ИИ), экспертный byline, рендер в каналах | G02,G03,G04 | PENDING (#8) |
| W02-004 | Soils: SoilGrids REST (pH/SOC/текстура) + ручные зоны; координаты → внешний сервис под clearance (PII_EGRESS gate) | G02,G03,G05 | PENDING (#9) |
| W02-005 | Insolation: ShadeMap embed → SunCalc+MapLibre (клиент); wizard участка (полигон/ориентация/строения) | G01,G06 | PENDING (#10) |
| W02-006 | Articles corpus: структура экспертных статей (byline, источник, версия), seed-корпус | G01 | PENDING (#11) |
| W02-007 | **Годовой план ухода на растение (под возраст):** персональный календарь на 12 мес из возраста/формировки/грунта/инсоляции; пересчёт при росте возраста | G02,G03,G04 | PENDING (#20) |
| W02-008 | **Возраст-адаптивная персонализация (тихая):** узнать возраст → подобрать функционал (напоминания → помощь семьи), без ярлыков; возраст приватен | G02,G03,G04 | PENDING (#21) |

## Наряды W03 (защита + AI-агент) — PENDING, опубликованы

W03-001 protection (#12) · W03-002 реестр препаратов (#13) · W03-003 guardrails (#14) · W03-004 LLM-tier (#15) ·
W03-005 inventory-pro (#16) · W03-006 обрезка T1 (#17) · W03-007 advisor-лестница (#18) · W03-008 резистентность (#19).
Acceptance/зависимости — [ROADMAP.md](ROADMAP.md#w03--защита-растений-и-ai-агент-pending).
Исполнение — после wave-gate W02 (Step 0).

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
Наряд стартует только при Step 0: зависимости в main + gate предыдущей волны записан.

## Приёмочный сценарий MVP (W01–W04)

«Регистрация → участок → растение → утренний обход (≤3 дел) → предупреждение о заморозках (multi-channel) →
карточка-запрос → схема обработки под guardrails → grant → задача календаря + резерв остатков».
На середине принудительно оборвать основной LLM — работа продолжается на детерминированном
тире без потери контекста, Degraded-событие видно, бюджет показан, мерж только на зелёных гейтах.
