# Контракт модуля

Модуль = **mlogpkg-пакет (серверная часть) + web-манифест (клиентская часть) + e2e-оракул**.
Ядро не переписывается при добавлении модуля: модуль = знания + паттерны + UI-слот + карточки.

## Структура

```
modules/<id>/
├── module.json        # манифест: id, version, core-pin, permissions/clearances, UI-точки
├── <id>.mlog          # паттерны: routes, cron, memory-seed, калькуляторы
├── knowledge/         # породы/сорта/правила (JSON/MD) → seed в typed memory (namespace модуля)
├── cards/             # карточки помощника (справка + калькулятор + запрос к ИИ)
├── ui/                # lazy-loaded web-компоненты для слотов оболочки
└── e2e/               # оракул: детерминированный сценарий на обоих бэкендах (TW↔VM)
```

## Манифест (эскиз, уточняется по REFERENCE.md)

```json
{
  "id": "niwaki",
  "version": "0.1.0",
  "core_pin": "0.42.0",
  "clearances": ["memory:niwaki", "cron", "call_llm"],
  "ui_slots": ["tab:reference", "card:pruning", "plant:training"],
  "memory_namespace": "niwaki",
  "e2e": "e2e/oracle.mlog"
}
```

## Правила
- Установка модуля = `mlog check` / `mlog audit` его кода: секрет в respond, SQL-конкатенация, LLM→действие без grant — **отказ до запуска**.
- Clearances декларируются явно; необъявленное действие — громкий отказ (fail closed).
- Чувствительные потоки — внутри одного паттерна (границы threat-model, №951–№952 в работе).
- Bounded subset: модуль объявляет подмножество языка с гарантированной parity TW↔VM; расширение — PR с новым доказательством.
- E2e-оракул детерминирован (mock LLM где нужно), offline-only в CI.

## Реестр модулей (дорожная карта)
niwaki (P0) · advisor (P0) · calendar (P0) · age-engine (P0, в ядре) · insolation (P0) · assistant-cards (P0) ·
protection (P1) · treatment-planner (P1 флагман) · inventory-pro (P1) · articles (P1) · soils (P1) · beds (P1) ·
pruning T1 (P1) · family (P1) · voice (P1) · weather (P1) · procurement (P2) · market (P2) · irrigation (P2) ·
mcp (P2) · telegram (P2) · sensors (P3) · community (P3) · pruning T2 (P3 research).
