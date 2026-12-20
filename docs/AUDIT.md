# AUDIT — как верифицируется работа

Адаптировано из HUK docs/AUDIT.md. **Delivered ≠ accepted.**

- **Delivered** = смержено на зелёном CI (все обязательные гейты G01–G04 на merge-коммите).
- **Accepted** = посмертный вердикт **Auditor** после мержа. Agent не self-certifies.

## Что проверяет Auditor
1. **Fact base:** утверждения PR подтверждены фактом (file:line, grep, запуск, CI), не прозой.
2. **Контракты:** тесты доказывают поведение (нативные `mlog test`, модели JS/Python). Покрытие permission/grants, safety-policy, калькуляторов, правил ротации, age-engine.
3. **Same-effect paths (три grep):** все пути к тому же эффекту закрыты в общей точке или перечислены с причиной.
4. **Инварианты AGENTS.md §5 (S1–S10):** taint+grants, authority, секреты, PII egress, family default-deny, cost fuse, канал-агностичность, Degraded loud, fail closed.
5. **Docs:** затронутые документы обновлены в том же PR.
6. **Пин/parity:** бамп mlog сопровождается parity-доказательством TW↔VM.

## Wave-gate записи
Следующая волна не стартует, пока не записан gate-вердикт предыдущей. Запись: дата, волна, вердикт (GREEN / GREEN-WITH-FINDINGS / RED), evidence (ссылки на PR/тесты/прогоны), findings → наряды.

| Волна | Дата | Вердикт | Evidence | Findings |
|---|---|---|---|---|
| W00 | 2026-12-20 | GREEN | commit `f4cccab`; CI run 50631195224 success (secrets-scan + mlog check/audit/test); pin SHA256 сверен | — |
| W01 (частично) | 2026-12-20 | GREEN-WITH-FINDINGS | `agents/garden.mlog` 7/7 + audit clean; `agents/consultant.mlog` 4/4; `main.mlog`/`site/shell.mlog` check OK / audit clean; живой `tests/serve/auth-probe.mjs` **15/15** (register/login/logout, CSRF, role-gate, no enumeration); PWA local-first + Caddy-превью проверены | LIM-SAUTH-1 in-memory user/session store (нужен `METALOGOS_HMAC_KEY` + персистентность) → W01-003; `db_insert` experimental tier; облачный CRUD tenant-binding не shipped (демо owner-gated, без ПДн) → W01-003; wizard участка → W01-005 |

## Формат вердикта
- **GREEN:** все контракты доказаны, инварианты соблюдены, findings нет.
- **GREEN-WITH-FINDINGS:** принято, но есть некритичные findings → наряды следующей волны.
- **RED:** дефект инварианта/контракта → откат/фикс-наряд, волна не закрыта.
