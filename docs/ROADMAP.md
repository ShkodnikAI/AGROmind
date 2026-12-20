# ROADMAP — подробный план реализации AGROmind

Мастер-план декомпозиции концепции [01-concept.md](01-concept.md) (v1.3) на **волны** и **наряды**.
Живой статус-трекер: [PLAN.md](PLAN.md). Метод: [../AGENTS.md](../AGENTS.md). Приёмка: [AUDIT.md](AUDIT.md).
Наряды пишет и публикует **Auditor** как issues (`.github/ISSUE_TEMPLATE/naryad.yml`); **Agent** исполняет
опубликованные (одна ветка/серия коммитов → зелёные гейты → мерж). *Delivered ≠ accepted.*

## Принципы (сквозные)

- **Authority:** регламент / этикетка / Госкаталог > LLM. AI не арбитр безопасности. Расхождение → громкий типизированный отказ.
- **Инварианты S1–S10** (AGENTS.md §5): taint+grants на необратимое; authority; секреты env-only; PII-egress clearance; family default-deny; cost-fuse; канал-агностичное ядро; Degraded-loud; same-effect paths; fail-closed/fail-loud.
- **Детерминированное ядро всегда бесплатно и работает без AI** — низ лестницы деградации.
- **Данные у пользователя:** local-first (W01, модель B); hosted multi-tenant — infra-трек C (HUK-шард).
- **Гейты:** G01 secrets-scan · G02 mlog check · G03 mlog audit · G04 mlog test · G05 serve-probe · G06 модели (JS/Python). Мерж только на всех зелёных на merge-коммите.
- **Wave-gate:** следующая волна не стартует без записи приёмки предыдущей (AUDIT.md). Наряд стартует только при Step 0 (зависимости в main + gate записан).
- **Пин ядра:** mlog v0.42.0 (`infra/metalogos-pin.json`, SHA256). Бамп — отдельный наряд с parity TW↔VM.
- **Платформенные границы 0.42.0** (факт-база [research/w01-003-tenant-identity.md](research/w01-003-tenant-identity.md)): Hash opaque (нет персистентного credential-store), identity built-in session_auth не экспонируется route, Vision No-Go (внешний провайдер), Voice scaffold. Учтены в декомпозиции.

## Волны (обзор)

| Волна | Атомарная цель | Зависит от | Статус |
|---|---|---|---|
| **W00** | Скелет repo: процесс, документы, пин, гейты, валидированное mlog-ядро | — | DONE |
| **W01** | Фундамент сада: auth-поверхность, реестр, age-engine, журнал, экспорт, S5-домен, local-first PWA | W00 | DONE |
| **W02** | Двойник участка — среда и знания: таблицы доз, calendar/cron, карточки, грунты, инсоляция, wizard участка, статьи | W01 | IN_PROGRESS |
| **W03** | Защита растений и AI-агент: реестры вредителей/болезней/препаратов, treatment-planner guardrails + LLM-tier, inventory-pro, обрезка T1, advisor-лестница | W02 | PENDING |
| **W04** | Проактивный помощник и каналы: погода/алерты, утренний обход, Viber-бот, family grants, voice, адаптеры каналов | W03 | PENDING |
| **W05** | Закупки, автополив, рынок: procurement-симуляция сезона, каталог BY, irrigation wizard/T1/T2 | W03,W04 | PENDING |
| **W06** | Платформа и showcase: реестр модулей + контракт, Niwaki Harmony, MCP, app-D (TW↔VM), hosted demo | W03,W04,W05 | PENDING |
| **C** | Infra hosted multi-tenant: TLS, шард на пользователя, persistent store, K8s, deploy-smoke | W01 (параллельно) | PENDING |
| **R** | Research (P3): обрезка T2 (3D), irrigation T3 (ET0), vision-валидация, voice production | W06 | P3 |

---

## W00 — Скелет (DONE)

| Наряд | Scope | Acceptance | Гейты | Статус |
|---|---|---|---|---|
| W00-001 | Документы + AGENTS/CONTRIBUTING/SECURITY | docs на месте, метод описан | G02 | DONE |
| W00-002 | Пин mlog v0.42.0 | SHA256 сверен с релизом | G02,G03 | DONE |
| W00-003 | mlog-ядро: shell + consultant + tests | check/audit clean, test 4/4 | G02,G03,G04 | DONE |
| W00-004 | CI + naryad-форма + PR-шаблон + Caddyfile + static + cards | CI зелёный | G01–G04 | DONE |

## W01 — Фундамент сада (DONE)

| Наряд | Scope | Acceptance | Гейты | Статус |
|---|---|---|---|---|
| W01-001 | Домен `agents/garden.mlog`: schema, реестр (сорт/подвой/возраст/формировка), age-engine, append-only журнал, экспорт, grant-удаление | нативные тесты реестра/возраста/журнала/экспорта/гранта | G02,G03,G04 | DONE (#1) |
| W01-002 | Auth-поверхность `main.mlog`: session_auth (MX-004), middleware, requires=[owner], публичные карточки | живой прогон register/login/logout/CSRF/role-gate 15/15 | G02,G03,G05 | DONE (#2) |
| W01-003 | S5-изоляция домена (owner-scoped SQL). Облачный tenant-binding → трек C (платформенный блокер) | cross-owner read/delete denied; grant owner-scoped | G02,G03,G04 | DONE/DEFERRED→C (#3) |
| W01-004 | Local-first PWA `static/app/`: IndexedDB, age-engine, пересчёт, экспорт/удаление, offline SW, manifest, доступный UI | PWA работает офлайн, данные на устройстве | G01 | DONE (#4) |
| W01-005 | Wizard участка → перенесён в W02-005 | — | — | MOVED→W02 (#5) |

## W02 — Двойник участка: среда и знания (IN_PROGRESS)

| Наряд | Scope | Acceptance (тестируемо) | Гейты | Зависит | Статус |
|---|---|---|---|---|---|
| W02-001 | Таблицы доз `data/norms/*.json` + data-driven `DoseFor` (культура×возраст×формировка×грунт) | DoseFor по таблице; age-bands; fallback; drift-check JSON↔литерал; 13/13 | G02,G03,G04 | W01 | DONE (#6) |
| W02-002 | Calendar/cron: сезонные задачи (BBCH/фенология) + `cron_run` напоминания + правило «утренний обход ≤3 дел» | детерминированные правила сезона; cron-окно fires-once; ≤3 дел; тесты | G02,G03,G04 | W02-001 | PENDING (#7) |
| W02-003 | Карточки помощника: расширение `data/cards/` (справка+калькулятор+запрос к ИИ), экспертный byline, рендер в каналах | карточка имеет deterministic fallback; byline+источник; рендер PWA/Viber/SMS | G02,G03,G04 | W02-001 | PENDING (#8) |
| W02-004 | Soils: SoilGrids REST (pH/SOC/текстура) + ручные зоны; координаты → внешний сервис под clearance | SoilGrids baseline + ручные зоны; PII_EGRESS gate на координаты; тесты | G02,G03,G05 | W02-001 | PENDING (#9) |
| W02-005 | Insolation: ShadeMap embed → SunCalc+MapLibre (клиент); wizard участка (полигон/ориентация/строения/зоны) | wizard сохраняет полигон/ориентацию/строения; инсоляция считается; тесты модели | G01,G06 | W02-001 | PENDING (#10) |
| W02-006 | Articles corpus: структура экспертных статей (byline/источник/версия/дата), seed-корпус | статья имеет byline+источник+версию; AI-черновик→ревью; seed ≥ N | G01 | W02-003 | PENDING (#11) |
| W02-007 | **Годовой план ухода на каждое растение (под возраст):** из возраста/формировки/грунта/инсоляции → персональный календарь на 12 мес (подкормки по age-engine, обрезка, обработки, полив, побелка/укрытие); пересчёт при росте возраста | план генерируется на 12 мес; дозы совпадают с DoseFor; пересчёт при age+1; детерминированный fallback; тесты | G02,G03,G04 | W02-001,W02-002 | PENDING (#20) |
| W02-008 | **Возраст-адаптивная персонализация (тихая):** ненавязчиво узнать возраст → подобрать функционал (напоминания/крупный UI/голос → помощь семьи); без ярлыков; возраст — приватный local-first параметр | возраст не уходит наружу без clearance (S4/S5); tier подбирается без стигмы; proposal family-режима; тесты | G02,G03,G04 | W01-004 | PENDING (#21) |

**Owner-decisions W02:** источник Госкаталога РБ/РФ + лицензии FRAC/IRAC (для W03, seed заранее); приоритет voice; магазины BY (W05). Нормы доз — baseline, верификация экспертом перед production.

## W03 — Защита растений и AI-агент (PENDING)

Флагман безопасности: **treatment-planner**. LLM предлагает (tainted) → детерминированные guardrails → громкий отказ при нарушении → grant владельца → задачи + резерв остатков.

Наряды опубликованы как issues **#12–#19** (W03-001…008). Исполнение — после wave-gate W02 (Step 0).

| Наряд | Scope | Acceptance (тестируемо) | Гейты | Зависит | Owner-decision |
|---|---|---|---|---|---|
| W03-001 | Реестр вредителей/болезней `data/protection/*.json`: симптомы, хозяева (растения-хозяева), пороги, карточки | host-plant mapping; симптом→карточка; deterministic fallback; тесты | G02,G03,G04 | W02 | — |
| W03-002 | Реестр препаратов `data/products/*.json`: д.в., FRAC/IRAC код, PHI, кратность, доза, регистрация (страна+культура), СИЗ, класс пчёл | каждый препарат имеет authority-источник+версию+дату; регистрация проверяема; тесты | G02,G03,G04 | W02 | источник Госкаталога + лицензии FRAC/IRAC |
| W03-003 | Treatment-planner **guardrails** (детерминированные): FRAC/IRAC-ротация, PHI vs уборка, макс кратность, доза=f(age-engine,грунт), баковые смеси, погодное окно, лёт пчёл, СИЗ, наличие, регистрация | каждое правило — нативный тест; нарушение → типизированный громкий отказ; authority>LLM | G02,G03,G04 | W03-002,W02-001 | — |
| W03-004 | Treatment-planner **LLM-tier**: learnable предлагает схему (tainted) → guardrails валидируют → grant → задачи календаря + резерв остатков | LLM→действие только через валидацию+grant (S1); mock-LLM тесты; refusal-классы | G02,G03,G04,G05 | W03-003,W03-007 | — |
| W03-005 | Inventory-pro: остатки препаратов, резерв при обработке, сроки годности, low-stock алерты | резерв уменьшает остаток; expiry/low-stock правила; тесты | G02,G03,G04 | W03-002 | — |
| W03-006 | Обрезка T1: фото-кольцо (стороны N/NE/…) + 2D-разметка + AI под guardrails (внешний vision, PII clearance) | фото со всех сторон хранятся; 2D-разметка; vision под clearance; guardrails обрезки | G01,G03,G06 | W02-005 | vision-провайдер |
| W03-007 | Advisor-лестница: ModelRouter (priority/quota-runway) + локальный Ollama-тир → облако → детерминизм; Degraded-loud + budget-fuse | каждый спуск = Degraded(t)+баннер; quota-runway останавливает очередь; mock-тесты | G02,G03,G04,G05 | W02 | границы free/paid квот |
| W03-008 | Резистентность: темпоральное ограничение по журналу обработок (typed memory), ротация MoA по истории | история обработков → запрет повторного MoA в окне; тесты | G02,G03,G04 | W03-003,W03-005 | — |

## W04 — Проактивный помощник и каналы (PENDING)

Возраст-адаптивная персонализация: приложение тихо узнаёт возраст и подбирает функционал (от напоминаний до помощи семьи). Помощник приходит сам: утренний обход, алерты, напоминания. Ядро канал-агностично (S7).

| Наряд | Scope | Acceptance (тестируемо) | Гейты | Зависит | Owner-decision |
|---|---|---|---|---|---|
| W04-001 | Погода: OpenWeather интеграция + правила детекции града/заморозков | min T<0 → frost-warning; град-правило; тесты на синтетике | G02,G03,G05 | W02-002 | API-ключ/бюджет |
| W04-002 | Утренний обход: cron-генерация ≤3 дел из календаря+погоды+фенологии, проактивные карточки | ≤3 дел; приоритизация; детерминированный fallback; тесты | G02,G03,G04 | W04-001,W02-002 | — |
| W04-003 | Эскалация алертов: push + Viber + SMS ночью; пропущенное критическое → семейный admin | канал-агностичная доставка; ночной SMS; эскалация; тесты | G02,G03,G05 | W04-001,W04-005 | SMS-шлюз/бюджет |
| W04-004 | Viber-бот адаптер: webhook + keyboard/cards + привязка к ядру | webhook-secret валидация; карточки рендерятся; core не знает канала | G02,G03,G05 | W02-003 | Viber partner-аккаунт |
| W04-005 | Family mode: grants owner/admin/viewer (default-deny), удалённый мониторинг | чужой сад не виден без grant; role-check на мутациях; тесты | G02,G03,G04,G05 | W01-003 | — |
| W04-006 | Voice I/O: STT/TTS через провайдер (mlog voice scaffold), доступность | голосовой ввод/вывод; fallback текст; WCAG | G03,G06 | W03-007 | приоритет voice в MVP |
| W04-007 | Адаптеры каналов: Telegram / SMS / Web Push (единый контракт ядра) | каждый адаптер — единый интерфейс; core неизменен; тесты | G02,G03,G05 | W04-004 | — |
| W04-008 | **Прогноз на 10 дней → действия:** по 10-дневному прогнозу предлагать агроприёмы с учётом культуры/возраста/формировки/грунта/инсоляции (отложи полив при дожде, окно обработки, укрытие при заморозке, полив при жаре+песке) | детерминированные правила «прогноз+растение+грунт→действие»; тесты на синтетическом прогнозе; authority; fallback | G02,G03,G04,G05 | W04-001,W02-001,W02-004 | PENDING (#22) |

## W05 — Закупки, автополив, рынок (PENDING)

| Наряд | Scope | Acceptance (тестируемо) | Гейты | Зависит | Owner-decision |
|---|---|---|---|---|---|
| W05-001 | Procurement: симуляция сезона — остатки + наличие на рынке + необходимые препараты на новый сезон | список закупки = f(остатки, рынок, план сезона); тесты | G02,G03,G04 | W03-005,W03-004 | — |
| W05-002 | Market catalog BY (21vek/oz/deal/агро): наличие + справочные цены + AI-поиск с верификацией | курируемый каталог + ручной ввод; цены справочные; верификация | G01,G03,G06 | W05-001 | приоритетные магазины |
| W05-003 | Irrigation wizard (проектирование) + T1 расписание+погода | wizard зон/расписания; T1 учитывает погоду; тесты | G02,G03,G04 | W02-005,W04-001 | — |
| W05-004 | Irrigation T2: датчики (MQTT/HTTP-adapter) + grant на клапаны | adapter контракт; клапан только под grant (S1); тесты | G02,G03,G05 | W05-003 | железо/контроллеры |

## W06 — Платформа и showcase (PENDING)

| Наряд | Scope | Acceptance (тестируемо) | Гейты | Зависит |
|---|---|---|---|---|
| W06-001 | Реестр модулей + контракт ([module-contract.md](module-contract.md)): mlogpkg + манифест + UI-слот + e2e-оракул; check/audit модуля до запуска | установка модуля = check/audit; clearances declarative; неразрешённое → отказ | G02,G03,G04 | W03,W04 |
| W06-002 | Niwaki Harmony — первый подключаемый модуль (справочник пород/формировок/обрезки, знания+паттерны+карточки+e2e) | модуль ставится по контракту; ядро не переписано; e2e-оракул | G02,G03,G04,G06 | W06-001,W03-006 |
| W06-003 | MCP server (`mcp-serve`): tool-constructs как MCP tools, bearer auth | tools/list, tools/call; auth; тесты | G02,G03,G05 | W06-001 |
| W06-004 | app-D both-backend proof: e2e-оракулы TW↔VM parity, offline-only, mock LLM | parity на всех оракулах; расхождение → громкий finding | G04,G06 | W06-001 |
| W06-005 | Hosted demo + showcase packaging (both-backend, Degraded-сценарий, бюджет) | демо-сценарий MVP проходит; мерж на зелёных | G01–G06 | W06-004,C |

## C — Infra hosted multi-tenant (PENDING, параллельный трек)

Identity вне mlog (платформенный блокер A). HUK-модель: шард на пользователя.

| Наряд | Scope | Acceptance | Гейты | Owner-decision |
|---|---|---|---|---|
| C-001 | TLS-терминация (Caddy/Cloudflare Tunnel) — Secure-cookie работает в браузере | cookie принимается по TLS; LIM-SAUTH-3 закрыт | G05 | TLS-домен |
| C-002 | Шард на пользователя: proxy identity (TLS client-cert / header) → отдельный mlog serve / SQLite | физическая изоляция; S5-домен готов; routing-тесты | G05,G06 | модель identity |
| C-003 | Persistent store rung (users/sessions/gardens) — платформенная зависимость | персистентность между рестартами; LIM-SAUTH-1 закрыт | G05 | платформенный rung / версия mlog |
| C-004 | K8s deploy (HUK RUNBOOK): non-root uid 1000, healthcheck `mlog health`, Cloudflare Tunnel | деплой воспроизводим; health зелёный | G05 | K8s-доступ |
| C-005 | deploy-smoke CI (kind) | smoke на kind зелёный | G05,G06 | — |

## R — Research (P3)

| Наряд | Scope | Условие старта |
|---|---|---|
| R-001 | Обрезка T2 (3D-реконструкция) | после T1 + vision-валидация |
| R-002 | Irrigation T3 (ET0: Hargreaves/Penman-Monteith) | после T2 |
| R-003 | Vision-провайдер валидация (mlog Vision No-Go → внешний) | owner-decision провайдер |
| R-004 | Voice production (mlog Voice scaffold → провайдер) | после W04-006 |

---

## Маппинг модулей концепции → волны

| Модуль (реестр концепции) | Волна/наряд |
|---|---|
| garden registry / age-engine | W01-001, W02-001 |
| assistant-cards | W02-003 |
| calendar / cron | W02-002 |
| годовой план ухода на растение (под возраст) | W02-007 |
| возраст-адаптивная персонализация | W02-008 |
| прогноз на 10 дней → действия | W04-008 |
| soils | W02-004 |
| insolation / plot wizard | W02-005 |
| articles | W02-006 |
| protection (вредители/болезни) | W03-001 |
| treatment-planner (флагман) | W03-002…004, W03-008 |
| inventory-pro | W03-005 |
| pruning T1 | W03-006 |
| advisor (LLM-лестница) | W03-007 |
| weather / proactive | W04-001…003 |
| family | W04-005 |
| voice | W04-006 |
| telegram / sms / push / viber | W04-004, W04-007 |
| procurement / market | W05-001…002 |
| irrigation T1/T2 | W05-003…004 |
| niwaki / module-registry / mcp | W06-001…003 |
| showcase app-D / hosted demo | W06-004…005 |
| hosted multi-tenant | C-001…005 |
| pruning T2 / irrigation T3 / vision / voice-prod | R-001…004 |

## Приёмочный сценарий MVP (W01–W04)

«Регистрация → участок → растение → утренний обход (≤3 дел) → предупреждение о заморозках (multi-channel) →
карточка-запрос → схема обработки под guardrails → grant → задача календаря + резерв остатков».
На середине принудительно оборвать основной LLM — работа продолжается на детерминированном тире
без потери контекста, Degraded-событие видно, бюджет показан, мерж только на зелёных гейтах.

## Открытые owner-decisions (сводка)

1. Источник Госкаталога РБ/РФ + лицензии FRAC/IRAC таблиц (W03-002, seed заранее).
2. Vision-провайдер (W03-006) и приоритет voice (W04-006).
3. Viber partner-аккаунт (W04-004), SMS-шлюз/бюджет (W04-003).
4. Приоритетные магазины BY (W05-002), железо автополива (W05-004).
5. Границы free/paid AI-квот (W03-007).
6. Infra C: TLS-домен, модель identity, persistent-store rung / версия mlog, K8s-доступ.
7. Верификация норм доз экспертом перед production (W02-001 baseline).
