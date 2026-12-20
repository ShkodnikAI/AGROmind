# data/cards — карточки помощника

Паттерн **tega.plus** (`data/materials/cards/*.json`): кратко, но ёмко.
Карточка = **справка + калькулятор + готовый запрос к ИИ**, привязанный к контексту сада.
Работает на каждом тире лестницы деградации (детерминированный fallback).

## Формат
```json
{
  "id": "spring-nitrogen",
  "title": "...",
  "kind": "calculator | warning | reference | action",
  "summary": "краткая ёмкая справка",
  "query": "готовый запрос к ИИ (инъекция контекста сада)",
  "calculator": "pattern-ссылка (детерминированный fallback)",
  "tags": ["весна", "подкормка", "яблоня"],
  "authority": "источник норм (Госкаталог / этикетка / справочник)",
  "fallback": "deterministic"
}
```

Библиотеку пишут эксперты (AI-черновик → ревью, byline). Карточки рендерятся в каждом канале:
Viber keyboard/carousel, PWA cards, SMS short text.
