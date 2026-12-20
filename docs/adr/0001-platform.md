# ADR-0001 — Платформа: Metalogos + PWA + hosted-primary

- **Статус:** принято (Owner, 20.12.2026)
- **Контекст:** AgroMind-v2 (Expo/RN + OnSpace/Supabase) — Phase 1 MVP, вся ценность в инфраструктуре. Мастер-промпт v4.0 (Expo SDK 55) — ~70% объёма борьба с Android-сборкой. Niwaki Harmony v9.2 (Kotlin/Compose) — офлайн-справочник. Цель — флагманский showcase языка Metalogos.

## Решение
1. **Backend/агент — Metalogos** (`mlog serve`, typed memory, learnable patterns, cron, grants, mcp-serve). Supabase/OnSpace уходит.
2. **Клиент — PWA** (визуальный двойник) + **Viber-бот** (проактивный канал) + семейный режим. Гибрид A+B+C. APK при необходимости — Capacitor/TWA из той же базы.
3. **Хранение — hosted-primary:** mlog serve на K8s владельца (Rancher + Cloudflare Tunnel, паттерн HUK), session_auth (STAPEL MX-004), шард «один пользователь = один SQLite-файл». Данные у пользователя = владение (экспорт/удаление/default-deny grants).
4. **LLM-лестница:** ModelRouter (STAPEL) + локальный Ollama-тир → облако → детерминированное ядро; Degraded loud.
5. **Authority:** регламент/этикетка/Госкаталог > LLM; fail closed, fail loud.
6. **Процесс:** волны/наряды/гейты (HUK/STAPEL/ZAGRIBALKA), структура repo (tega-platform), пин mlog v0.42.0, merge на зелёных, delivered ≠ accepted.

## Последствия
- OAuth/RLS Supabase не нужны в MVP (данные не в облаке у третьих лиц; изоляция = шард + grants).
- Vision — внешний провайдер (mlog Vision не валидирован, No-Go).
- Android-сборка (EAS/keystore/FCM/SHA-1/Detox) исчезает как класс проблем.
- Переиспользуем активы экосистемы: session_auth, ModelRouter, K8s-runbook, privacy grants, CI mlog check/audit.

## Альтернативы (отвергнуты)
Expo/RN (сложность сборки остаётся) · Kotlin/Compose (только Android) · Flutter/KMP (ещё фреймворк) · Supabase-гибрид (два источника правды, данные в облаке) · browser-primary (противоречит потоку регистрации) · E2EE-гибрид (сложно, Tier 2).
