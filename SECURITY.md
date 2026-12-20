# Security Policy

## Секреты
- **Никогда** не коммитить секреты, токены, пароли, персональные данные, точные координаты реальных участков.
- Секреты только в переменных окружения сервера / GitHub Actions secrets. `.env` в `.gitignore`.
- CI `secrets-scan` (gitleaks) блокирует PR с утечкой.
- **Токены не передаются в чат/файлы.** Засвеченный токен считается скомпрометированным → немедленно отозвать (rotate). Для записи в repo — fine-grained токен только на этот repo с минимальным правом (Contents: write), отзывать после использования.

## Сообщения об уязвимостях
- Не открывай публичные issue с уязвимостями.
- Сообщи приватно владельцу (ShkodnikAI) через GitHub Security Advisories или контакт в профиле.
- Ожидай подтверждения и координируй раскрытие.

## Инварианты
См. `AGENTS.md` §5 (S1–S10): taint+grants, authority regulation>LLM, PII egress clearance, family default-deny, cost fuse, fail closed/fail loud.

## Пин ядра
Версия Metalogos зафиксирована в `infra/metalogos-pin.json` с SHA256. Бамп — отдельный наряд с parity-доказательством и приёмкой.
