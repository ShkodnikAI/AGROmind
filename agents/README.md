# agents — consultant

**consultant.mlog** — детерминированное ядро помощника (фаза 0 / W00):
- `SpringNitrogenGrams(age)` — возрастной калькулятор азота (placeholder; реальные таблицы доз seed в W02: age-engine + soil_zone + сорт/подвой).
- `CardById(id)` — библиотека карточек помощника (паттерн tega.plus: справка + калькулятор + готовый запрос к ИИ, привязанный к саду). Каждая карточка имеет детерминированный fallback.
- Нативные `test`-блоки (`mlog test agents/consultant.mlog`) — 4/4 зелёные.

## Лестница деградации (W03)
Тир 0 Ollama (локально) → Тир 1 облако через ModelRouter (vision/text) → **Тир 2 детерминированное ядро (этот файл)**.
Каждый спуск — `Degraded(t)` → UI-баннер. Детерминированное ядро работает всегда и бесплатно.

## Authority
Регламент / этикетка / Госкаталог > LLM. Learnable tier (W03) предлагает схему → детерминированная валидация
(FRAC/IRAC, PHI, погода, наличие, регистрация) → grant владельца → действие. Прямой LLM→действие запрещён (S1).

## Тесты
```bash
mlog check agents/consultant.mlog && mlog audit agents/consultant.mlog
mlog test  agents/consultant.mlog
```
