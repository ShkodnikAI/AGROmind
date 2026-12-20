<p align="center"><img src="assets/images/logo.png" width="220" alt="AGROmind"></p>

# AGROmind — интерактивный помощник садовода на Metalogos

**Цифровой двойник участка + проактивный помощник садовода с возраст-адаптивной персонализацией.**
Вовремя подскажет, предупредит о граде и заморозках, напомнит о поливе и агроприёмах,
составит **годовой план ухода за каждым растением под его возраст**, предложит действия
**по прогнозу погоды на 10 дней** (с учётом культуры и грунтов) и схему обработок с учётом
резистентности и наличия препаратов. Приложение тихо узнаёт возраст пользователя и подбирает
функционал — от напоминаний до помощи семьи, без ярлыков.

> Статус: **W01 закрыта, W02 в работе** (таблицы доз доставлены). Функционал наполняется по волнам
> ([docs/PLAN.md](docs/PLAN.md), [docs/ROADMAP.md](docs/ROADMAP.md)). Первый экран дизайна —
> [static/design/](static/design/).

## Платформа

- **Backend / агент:** [Metalogos](https://github.com/ShkodnikAI/Metalogos-) (`mlog serve`),
  пин **v0.42.0** ([infra/metalogos-pin.json](infra/metalogos-pin.json), SHA256 сверен).
- **Клиент:** PWA (визуальный двойник) + **Viber-бот** (проактивный канал) + семейный режим.
  Гибрид A+B+C — см. [docs/01-concept.md](docs/01-concept.md) §13.
- **Данные у пользователя (local-first, модель B):** владение (экспорт / удаление / default-deny grants).
  Облачный multi-tenant — отдельная infra-волна C (HUK-шард на пользователя).
- **Authority:** регламент / этикетка препарата > LLM. AI не арбитр безопасности. Fail closed, fail loud.

## Структура

```
AGROmind/
├── main.mlog        # server entry: session_auth + routes (импорт ./site/shell, ./agents/*)
├── site/shell.mlog  # публичная оболочка RU/BY/EN (шаблоны + словари)
├── agents/          # garden.mlog (домен W01/W02) + consultant.mlog (карточки); learnable tier — W03
├── data/            # norms/ (таблицы доз), cards/ (карточки помощника), protection/products — W03
├── static/          # logo, css + app/ (local-first PWA) + design/ (экраны дизайна)
├── tests/serve/     # живой auth-гейт G05 (MX-004-матрица); нативные mlog test — в agents/
├── docs/            # источник истины: концепция, ROADMAP, USER_JOURNEY, план, архитектура, решения, аудит
├── scripts/         # publish_naryads.py (публикация нарядов в issues)
├── infra/           # metalogos-pin.json
├── deploy/          # Caddyfile (reverse proxy + static + PWA)
└── .github/         # CI (secrets-scan + mlog check/audit/test + serve-probe), naryad-форма, PR-шаблон
```

## Быстрый старт

```bash
# 1. Бинарник mlog (проверить checksum по SHA256SUMS релиза)
base=https://github.com/ShkodnikAI/Metalogos-/releases/latest/download
curl -sSLO $base/mlog-linux-x86_64 && curl -sSLO $base/SHA256SUMS
grep ' mlog-linux-x86_64$' SHA256SUMS | sha256sum -c -
chmod +x mlog-linux-x86_64 && sudo mv mlog-linux-x86_64 /usr/local/bin/mlog

# 2. Гейты (должны быть зелёными)
for f in main.mlog site/*.mlog agents/*.mlog; do mlog check "$f" && mlog audit "$f"; done
mlog test agents/garden.mlog && mlog test agents/consultant.mlog

# 3. Запуск сайта + статика/PWA
METALOGOS_HMAC_KEY=dev-key mlog serve main.mlog   # :8080, built-in /health
caddy run --config deploy/Caddyfile --adapter caddyfile   # :8090 (static + /app/ + proxy)
```

## Процесс (волны → наряды → гейты → мерж на зелёных)

Работаем по методу экосистемы ([AGENTS.md](AGENTS.md)): **Owner** задаёт направление,
**Auditor** пишет и публикует наряды (issues), **Agent** исполняет — одна ветка, один PR,
мерж только когда **все обязательные проверки зелёные на merge-коммите**.
*Delivered ≠ accepted*: приёмка — посмертный вердикт Auditor ([docs/AUDIT.md](docs/AUDIT.md)).

- Подробный мастер-план: [docs/ROADMAP.md](docs/ROADMAP.md)
- Алгоритм работы пользователя: [docs/USER_JOURNEY.md](docs/USER_JOURNEY.md)
- План волн и нарядов (трекер): [docs/PLAN.md](docs/PLAN.md)
- Решения владельца: [docs/OWNER_DECISIONS.md](docs/OWNER_DECISIONS.md)
- Контракт модуля: [docs/module-contract.md](docs/module-contract.md)
- ADR-0001 (платформа): [docs/adr/0001-platform.md](docs/adr/0001-platform.md)

## Экосистема

Переиспользуем паттерны: **tega-platform** (mlog-сайт + consultant + карточки + CI),
**STAPEL** (волны/наряды/гейты, ModelRouter, session_auth), **HUK** (AGENTS.md, AUDIT, K8s-runbook),
**ZAGRIBALKA** (процедура, пины, privacy default-deny).

## Лицензия

Apache-2.0 — см. [LICENSE](LICENSE).
