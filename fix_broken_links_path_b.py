#!/usr/bin/env python3
"""
Path B: Replace broken relative links with plain text + GAP reference.
Only replaces links where the target file does NOT exist.
"""
import re
from pathlib import Path

REPO = Path(__file__).resolve().parent

LINK_RE = re.compile(r'\[([^\]]*)\]\(([^)]+)\)')

# Files to process (relative to repo root)
FILES_TO_CHECK = [
    '_sidebar.md',
    'as-built/README.md',
    'as-built/address-subsystem.md',
    'as-built/evidence/dbstationary-source-register.md',
    'as-built/ocr-symbol-analyzer.md',
    'as-built/sqlite-data-layer.md',
    'as-built/traceability.md',
    'as-built/umms-client.md',
]

def resolve_link(base_file: Path, link_target: str):
    if link_target.startswith(('http://', 'https://', 'mailto:')):
        return None
    if link_target.startswith('#'):
        return None
    link_target = link_target.split('#')[0].split('?')[0]
    return (base_file.parent / link_target).resolve()

def classify_link(target: str):
    if '.cs' in target:
        return 'DBS-GAP-003'
    if 'V001__init_tables.sql' in target:
        return 'DBS-GAP-004'
    if 'External' in target:
        return 'DBS-GAP-006'
    if target.endswith('.md') and 'DbStationary.Data' in target:
        return 'DBS-GAP-003'
    return None

def process_file(filepath: Path) -> int:
    content = filepath.read_text(encoding='utf-8')
    original = content
    changes = []

    def replacer(match):
        text = match.group(1)
        target = match.group(2)
        resolved = resolve_link(filepath, target)

        if resolved is None:
            return match.group(0)

        if not resolved.exists():
            gap = classify_link(target)
            if gap:
                replacement = f'{text} <sup>[{gap}]</sup>'
            else:
                replacement = text
            changes.append((target, replacement))
            return replacement
        return match.group(0)

    content = LINK_RE.sub(replacer, content)

    if content != original:
        filepath.write_text(content, encoding='utf-8')
        print(f"\n[MOD] {filepath.relative_to(REPO)}:")
        for old, new in changes:
            print(f"  - [{old}] -> {new}")
        return 1
    return 0

def main():
    changed = 0
    skipped = 0
    for rel_path in FILES_TO_CHECK:
        filepath = REPO / rel_path
        if not filepath.exists():
            print(f"[SKIP] {rel_path} (не найден)")
            skipped += 1
            continue
        if process_file(filepath):
            changed += 1
        else:
            print(f"[OK]   {rel_path} — битых ссылок не найдено")

    print(f"\n{'='*60}")
    print(f"Изменено файлов: {changed}")
    print(f"Пропущено (не найдено): {skipped}")
    print(f"{'='*60}")
    print("\nСледующий шаг: python3 scripts/validate_docs.py")

if __name__ == '__main__':
    main()
