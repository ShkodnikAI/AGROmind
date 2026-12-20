#!/usr/bin/env python3
"""Публикация нарядов (work orders) как GitHub issues.

Auditor публикует наряды из JSON-payload (docs/naryads/<wave>.json).
Скрипт идемпотентен: существующие issues с тем же title пропускаются.

Токен берётся ТОЛЬКО из окружения (GH_TOKEN / GITHUB_TOKEN) — никогда не
хранится в repo/чате (AGENTS.md S3). В песочнице Arena GitHub-подключение
настраивается платформой; если токена нет — скрипт ничего не публикует и
печатает инструкцию (exit 2).

Запуск:
    GH_TOKEN=... python3 scripts/publish_naryads.py docs/naryads/w03.json
    python3 scripts/publish_naryads.py docs/naryads/w03.json --dry-run

Payload: {"repo": "owner/name", "wave": "W03", "issues": [{"title","body","labels"}]}
"""
import json
import os
import sys
import urllib.error
import urllib.request

API = "https://api.github.com"


def _req(method, url, token, payload=None):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"Bearer {token}")
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    req.add_header("User-Agent", "agromind-naryad-publisher")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def existing_titles(repo, token):
    titles = set()
    page = 1
    while True:
        url = f"{API}/repos/{repo}/issues?state=all&per_page=100&page={page}"
        batch = _req("GET", url, token)
        if not batch:
            break
        for it in batch:
            if "pull_request" not in it:
                titles.add(it["title"])
        if len(batch) < 100:
            break
        page += 1
    return titles


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if not args:
        print("usage: publish_naryads.py <payload.json> [--dry-run]", file=sys.stderr)
        return 2
    path = args[0]
    with open(path, encoding="utf-8") as f:
        spec = json.load(f)
    repo = spec["repo"]
    issues = spec["issues"]

    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token and not dry:
        print(
            "Нет GitHub-токена в окружении (GH_TOKEN / GITHUB_TOKEN).\n"
            "Публикация не выполнена. Подключите GitHub в Arena (или задайте токен в env)\n"
            "и повторите: python3 scripts/publish_naryads.py " + path + "\n"
            "Секреты не хранятся в repo/чате (AGENTS.md S3).",
            file=sys.stderr,
        )
        return 2

    if dry:
        print(f"[dry-run] {repo}: {len(issues)} нарядов волны {spec.get('wave','?')}")
        for it in issues:
            print(f"  - {it['title']}  labels={it.get('labels', ['naryad'])}")
        return 0

    have = existing_titles(repo, token)
    created, skipped = 0, 0
    for it in issues:
        if it["title"] in have:
            print(f"skip (exists): {it['title']}")
            skipped += 1
            continue
        payload = {
            "title": it["title"],
            "body": it["body"],
            "labels": it.get("labels", ["naryad"]),
        }
        try:
            res = _req("POST", f"{API}/repos/{repo}/issues", token, payload)
            print(f"created #{res['number']}: {it['title']}")
            created += 1
        except urllib.error.HTTPError as e:
            print(f"ERROR {e.code} on {it['title']}: {e.read().decode('utf-8')[:300]}", file=sys.stderr)
            return 1
    print(f"done: created={created} skipped={skipped} total={len(issues)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
