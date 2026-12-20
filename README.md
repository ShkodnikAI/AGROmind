<p align="center"><img src="assets/images/logo.png" width="220" alt="AGROmind"></p>

# AGROmind — интерактивный помощник садовода на Metalogos

**Цифровой двойник участка + проактивный помощник для людей в возрасте.**
Вовремя подскажет, предупредит о граде и заморозках, напомнит о поливе и агроприёмах,
посоветует, как спроектировать автополив, и составит схему обработок с учётом
резистентности и наличия препаратов.

> Статус: **W00 — скелет репозитория** (фаза 0). Документы, процесс, пины, гейты,
> валидированное mlog-ядро. Функционал наполняется по волнам ([docs/PLAN.md](docs/PLAN.md)).

## Платформа

- **Backend / агент:** [Metalogos](https://github.com/ShkodnikAI/Metalogos-) (`mlog serve`),
  пин **v0.42.0** ([infra/metalogos-pin.json](infra/metalogos-pin.json), SHA256 сверен).
- **Клиент:** PWA (визуальный двойник) + **Viber-бот** (проактивный канал) + семейный режим.
  Гибрид A+B+C — см. [docs/01-concept.md](docs/01-concept.md) §13.
- **Данные у пользователя:** владение (экспорт / удаление / default-deny grants), шард на пользователя.
- **Authority:** регламент / этикетка препарата > LLM. AI не арбитр безопасности. Fail closed, fail loud.

## Структура

```
AGROmind/
├── main.mlog        # server entry: session_auth + routes (импорт ./site/shell, ./agents/*)
├── site/shell.mlog  # публичная оболочка RU/BY/EN (шаблоны + словари)
├── agents/          # garden.mlog (домен W01) + consultant.mlog (карточки); learnable tier — W03
├── templates/       # HTML-шаблоны (по мере роста)
├── data/cards/      # карточки помощника (паттерн tega.plus): справка + калькулятор + запрос к ИИ
├── static/          # logo, css + app/ (local-first PWA: IndexedDB, service worker, manifest)
├── tests/serve/   # живой auth-гейт G05 (MX-004-матрица); нативные mlog test — в agents/
├── docs/            # источник истины: концепция, план волн, архитектура, решения, аудит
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
mlog check site/main.mlog && mlog audit site/main.mlog
mlog check agents/consultant.mlog && mlog audit agents/consultant.mlog
mlog test  agents/consultant.mlog

# 3. Запуск сайта
mlog serve site/main.mlog   # :8080, built-in /health
```

## Процесс (волны → наряды → гейты → мерж на зелёных)

Работаем по методу экосистемы ([AGENTS.md](AGENTS.md)): **Owner** задаёт направление,
**Auditor** пишет и публикует наряды (issues), **Agent** исполняет — одна ветка, один PR,
мерж только когда **все обязательные проверки зелёные на merge-коммите**.
*Delivered ≠ accepted*: приёмка — посмертный вердикт Auditor ([docs/AUDIT.md](docs/AUDIT.md)).

- План волн и нарядов: [docs/PLAN.md](docs/PLAN.md)
- Решения владельца: [docs/OWNER_DECISIONS.md](docs/OWNER_DECISIONS.md)
- Контракт модуля: [docs/module-contract.md](docs/module-contract.md)
- ADR-0001 (платформа): [docs/adr/0001-platform.md](docs/adr/0001-platform.md)

## Экосистема

Переиспользуем паттерны: **tega-platform** (mlog-сайт + consultant + карточки + CI),
**STAPEL** (волны/наряды/гейты, ModelRouter, session_auth), **HUK** (AGENTS.md, AUDIT, K8s-runbook),
**ZAGRIBALKA** (процедура, пины, privacy default-deny).

## Лицензия

Apache-2.0 — см. [LICENSE](LICENSE).
�лны/наряды/гейты, ModelRouter, session_auth), **HUK** (AGENTS.md, AUDIT, K8s-runbook),
**ZAGRIBALKA** (процедура, пины, privacy default-deny).

## Лицензия

Apache-2.0 — см. [LICENSE](LICENSE).
