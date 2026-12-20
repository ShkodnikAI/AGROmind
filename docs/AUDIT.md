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
| W01 (закрыта) | 2026-12-20 | GREEN-WITH-FINDINGS (принята, решение B) | `agents/garden.mlog` **9/9** (вкл. 2 S5-изоляции) + audit clean; `agents/consultant.mlog` 4/4; `main.mlog`/`site/shell.mlog` check OK / audit clean; живой `tests/serve/auth-probe.mjs` **15/15**; PWA local-first + Caddy-превью проверены; CI зелёный (3 джоба) | Облачный tenant-binding заблокирован платформой 0.42.0 (Hash opaque, нет identity-accessor) → волна **C**; решение владельца **B (local-first)** закрывает W01; wizard участка → W02; `db_insert` experimental |
| W02 (в работе) | 2026-12-20 | IN_PROGRESS | наряды W02-001…006 опубликованы (#6–#11); **W02-001 доставлен**: `agents/garden.mlog` **13/13** (data-driven DoseFor: культура×возраст×формировка×грунт, age-bands, fallback, drift-check JSON↔литерал), audit clean; `data/norms/nitrogen.json` (источник+версия+дата) + PWA на таблице доз | нормы — курируемый baseline, требует верификации экспертом + сверки с Госкаталогом/этикеткой перед production (authority); W02-002…006 впереди |

**Планирование (2026-12-20):** опубликован подробный мастер-план [ROADMAP.md](ROADMAP.md) — волны W00–W06 + infra-трек C + research R, acceptance-критерии и зависимости по каждому наряду, маппинг модулей концепции. Наряды следующей волны **W03** (защита растений + AI-агент, W03-001…008) опубликованы Auditor'ом как issues **#12–#19**; исполнение — после wave-gate W02. План запушен коммитом `a9db9a1`, CI **3/3 success** (secrets-scan + mlog + serve-probe). План — не вердикт приёмки; wave-gate записи выше остаются источником статуса.

## Формат вердикта
- **GREEN:** все контракты доказаны, инварианты соблюдены, findings нет.
- **GREEN-WITH-FINDINGS:** принято, но есть некритичные findings → наряды следующей волны.
- **RED:** дефект инварианта/контракта → откат/фикс-наряд, волна не закрыта.
