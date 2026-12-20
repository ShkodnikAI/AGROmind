# tests

- **Нативные mlog test-блоки** живут в `site/*.mlog` и `agents/*.mlog` (`test "..." { assert_eq(...) }`).
  Запуск: `mlog test agents/consultant.mlog`. Гейт G04.
- **Модели (JS/Python)** — по мере появления (W02+): калькуляторы, инсоляция, age-engine, правила ротации.
  Паттерн tega-platform: `tests/unit/*.test.js`, `tests/norms/*.py`, синтетические данные только.
- **e2e-оракулы** — детерминированные сценарии на обоих бэкендах (TW↔VM), offline-only, mock LLM где нужно
  (паттерн metalogos-examples). `.mlog` + `.expected` пары.

## Правила
- Синтетические данные only; никаких реальных садов/PII/координат в repo.
- Тесты обязательны для permission/grants, safety-policy, калькуляторов, правил ротации MoA, age-engine.
- Паритет TW↔VM проверяется на каждом оракуле; расхождение — громкий finding, не подгонка оракула.
