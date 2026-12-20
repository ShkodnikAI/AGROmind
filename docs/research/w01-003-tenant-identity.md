# W01-003 — источник identity для tenant-binding (факт-база + решение)

Дата: 2026-12-20. Наряд: #3. Статус: **NEEDS_INFO** (owner-decision: приватность/видимость + ADR-0001).

## Факт-база (проверено прогоном, не прозой)

1. **Built-in `session_auth` (MX-004) даёт role-gate, но НЕ identity в route.**
   - `requires=[owner]` и `require("owner")` проверяют роль (REFERENCE §3.4, §4.13).
   - Свободной переменной `user` в route нет: зонд `json_encode(user)` → `mlog check` «undefined variable: user» (пример `require(user.role==…)` в REFERENCE — иллюстративный, `doc-test: skip`).
   - В индексе 590 builtins нет `current_user/session_user/whoami/principal` — только `session_set/get/clear` (web-session state) и `session_login/logout/authenticate` (flow-session, mock в run).
2. **Ручной парсинг `_mlog_session` cookie блокируется taint-системой (S1 работает).**
   - Зонд `request_header("Cookie")` → `split`/`trim` → `if starts_with(...)` → `session_get` → `respond`:
     `mlog check` дал **`[UNTRUSTED_DECISION]`** (untrusted решает `if`) и **`[HTML_INJECTION]`/untrusted-egress** (taint проводится в respond). Это корректное поведение, не баг.
3. **LIM-SAUTH-1** (`docs/limitations.md`): users/sessions store — **in-memory SQLite** (`Connection::open_in_memory`), каждый рестарт забывает всех. `METALOGOS_HMAC_KEY` стабилизирует ключ подписи, **не персистентность**. Removal condition — persistent store rung (нет в 0.42.0).
4. **LIM-SAUTH-2**: регистрация ОТКРЫТА (нет invite/bootstrap gate) — owner-decision о первом-админе/invite.
5. **LIM-SAUTH-3**: cookie `Secure`, serve — plain HTTP; браузер по http дропает cookie. Нужен TLS-терминатор (Caddy в production; http-превью cookie не держит).
6. **Sanctioned lowering существует:** `redact(x, "hash_keyed")` → `public` trusted fingerprint (HMAC-SHA256 под `METALOGOS_REDACT_KEY`, REFERENCE §2.1/§4.11). comparisons через `ct_eq`. Это документированный путь валидации untrusted-токена.

## Доставлено сейчас (без owner-decision, in-scope)

**S5-изоляция на уровне домена** — `agents/garden.mlog`, 9/9 нативных тестов:
`AddGardenFor/ListPlantsFor/CountPlantsFor/ExportGardenFor/DeletePlantsFor` привязывают `owner_id` в SQL
(JOIN gardens … WHERE owner_id = ?). Чужой сад не читается и не удаляется; grant-удаление owner-scoped.
Изоляция enforced независимо от того, как HTTP получит owner_id.

## Развилка: откуда HTTP берёт owner_id (owner-decision)

| Вариант | Суть | Плюсы | Минусы / границы |
|---|---|---|---|
| **A (рекомендую)** | Собственный session-identity слой: db users (persistent file) + `hash_password`/`authenticate`, логин выдаёт токен, `session_set(redact(token,"hash_keyed"),"user_id", canonical_username_from_db)`, protected routes: `redact(cookie_token,"hash_keyed")` → `session_get` → trusted owner_id → bind. | Полный S5 + персистентность (db file); sanctioned taint-path; параметризованный lookup даёт trusted identity | Добавляет auth-слой поверх built-in → **addendum к ADR-0001**; нужен `METALOGOS_REDACT_KEY`; open-registration bootstrap — отдельно |
| **B** | PWA local-first как модель приватности W01 (данные на устройстве, облачного multi-tenant пока нет). Облачный sync — отдельная волна с external store. | Нет нового auth-слоя; честно; уже работает | Облачный CRUD отложен; нет cross-device |
| **C** | Шард на пользователя на прокси (HUK): отдельный mlog serve / SQLite на юзера, identity через TLS client-cert / proxy-header. | Физическая изоляция (шард) | Инфра-тяжёлый; K8s/TLS; identity вне mlog |

**Рекомендация: A** — закрывает #3 полностью (S5 + персистентность) документированным sanctioned-паттерном,
сохраняя built-in session_auth для credential-проверки. Требует явного решения владельца (приватность + ADR-addendum).

## Связанные owner-decisions
- LIM-SAUTH-2 bootstrap: первый-пользователь-админ или operator-minted invite?
- LIM-SAUTH-3 TLS: production за Caddy/Cloudflare Tunnel (HUK) — подтвердить.
- `METALOGOS_REDACT_KEY` / `METALOGOS_HMAC_KEY` — env владельца (не в repo).

## ДОПОЛНЕНИЕ 20.12.2026 — вариант A ЗАБЛОКИРОВАН платформой 0.42.0 (проверено прогоном)

Владелец выбрал A + open-registration. При реализации вскрыты два жёстких платформенных факта:

1. **Hash opaque — персистентный credential-store невозможен.** `to_string(hash_password(pw))` = `"[Hash]"`
   (маркер, не PHC). `kv_set/kv_get` и `db_insert/query` сериализуют Hash в строку `"[Hash]"`, тип теряется.
   `verify_password`/`authenticate` требуют живой `Hash` и отвергают String («expected Hash, got String»).
   String→Hash парсера в 590 builtins нет. Собственный слой «сохранил хеш при регистрации → проверил при логине»
   в 0.42.0 не реализуем: хеш нельзя ни сохранить, ни восстановить. Built-in session_auth работает потому,
   что хранит argon2id PHC внутри Rust (не экспонируется как mlog-значение).
2. **Identity built-in session_auth недоступна route-коду by design.** Зонд `session_get(sid_from_cookie, "username"/"user_id"/"roles"/…)`
   → taint проводится из untrusted cookie в результат → `[HTML_INJECTION]` untrusted-egress даже на булевых
   presence-флагах; `if` по cookie → `[UNTRUSTED_DECISION]`. Санкционированный `redact(hash_keyed)` меняет ключ
   (не совпадёт с реальным session id built-in). Свободного `user`/identity-builtin нет. Платформа намеренно
   даёт route только role-gate, не identity.

**Вывод:** server-side tenant-binding (вариант A) в mlog 0.42.0 **не реализуем** экспонированной поверхностью.
Это платформенная граница, не дефект AGROmind. S5-изоляция домена (9/9 тестов) готова и будет использована,
когда identity появится (вариант C или будущая версия mlog с identity-accessor + persistent-store rung).

### Пересмотренные осуществимые пути
| Вариант | Осуществимость в 0.42.0 | Суть |
|---|---|---|
| **B (рекомендую на W01)** | ✅ уже работает | Local-first PWA: данные на устройстве (IndexedDB), экспорт/удаление. Исполняет исходное требование владельца «все данные у пользователя». Облачного multi-tenant нет — нечего изолировать на сервере. |
| **C (production multi-tenant)** | ✅ инфраструктурно | Шард на пользователя на прокси (HUK): отдельный mlog serve / SQLite на юзера, identity через TLS client-cert / proxy-header ВНЕ mlog. mlog-route не нуждается в identity — шард и есть identity. S5-домен готов. |
| **A (свой auth-слой)** | ❌ заблокирован | Hash opaque + нет identity-accessor. Ждёт persistent-store rung + identity-accessor в mlog (owner/platform decision). |

**Рекомендация:** W01 = **B** (local-first, уже доставлено, исполняет «данные у пользователя»);
production hosted multi-tenant = **C** (HUK-шард, отдельная infra-волна). A — отложить до платформенного rung.
