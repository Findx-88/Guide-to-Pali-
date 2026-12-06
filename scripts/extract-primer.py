"""Decode the Pāli Primer PDF (old VRI Pāli font) into clean Unicode text.

Usage:  python -I scripts/extract-primer.py "E36- Pali Primer Lily de Silva -English.pdf" OUT.txt

The font draws each accented letter with one fixed Latin-1 glyph, so a lookup table restores it.
Bold text is drawn five times on top of itself; those repeats are collapsed.
Pages are separated by a line "=== PDF PAGE n ===" (1-based).
The script stops if it meets a glyph it does not know, rather than guessing.
"""
import re
import sys

import pypdf

GLYPHS = {
    '±': 'ā', '¾': 'Ā',
    '½': 'ṃ',
    'º': 'ṇ',
    '²': 'ī',
    '³': 'ū',
    'µ': 'ṭ', 'μ': 'ṭ',
    '¹': 'ḍ',
    '¼': 'ḷ',
    'ª': 'ṅ',
    '¥': 'ṛ',
    'œ': 'ś',
    'Œ': 'ṣ',
}
# Ordinary typography that is not Pāli.
ALLOWED = set('ñÑ’‘“”–—•é\xa0')


def decode(text: str) -> str:
    # The μ form of ṭ is often extracted with a space before it, mid-word ("pi μakehi" = piṭakehi).
    # Pāli words that start with ṭ start with ṭh, so a split μ followed by a vowel is joined back.
    text = re.sub(r'(?<=\S) +μ(?=[aeiou±²³])', 'μ', text)
    text = ''.join(GLYPHS.get(ch, ch) for ch in text)
    text = re.sub(r'(.{2,}?)\1{4}', r'\1', text)  # bold drawn 5×
    return text.replace('\xa0', ' ')


def main(src: str, out: str) -> None:
    reader = pypdf.PdfReader(src)
    pages = []
    unknown = {}
    for i, page in enumerate(reader.pages, 1):
        t = decode(page.extract_text() or '')
        for ch in t:
            if ord(ch) > 127 and ch not in ALLOWED and ch not in GLYPHS.values():
                unknown.setdefault(ch, i)
        pages.append(f'=== PDF PAGE {i} ===\n{t}')
    if unknown:
        sys.exit('Unknown glyphs (char: first page): ' + ', '.join(f'{c!r} U+{ord(c):04X}: p{p}' for c, p in unknown.items()))
    with open(out, 'w', encoding='utf-8') as f:
        f.write('\n'.join(pages) + '\n')
    print(f'{len(pages)} pages -> {out}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
