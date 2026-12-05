import argparse
from collections import Counter
from pathlib import Path
import json
import os
import re
import sys

import polib

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / "docs/burmese-localization/checkpoint"
MANUAL = dict(line.split('\t', 1) for line in (WORK / 'manual.tsv').read_text().splitlines())
MY_CHARS = re.compile(r'[\u1000-\u109f\uaa60-\uaa7f\ua9e0-\ua9ff]')
KEEP = re.compile(
    r'\{\{[^}]*\}\}|\{%.*?%\}|'
    r'</?[0-9]+>|</?[A-Za-z][^<>]*>|'
    r'https?://[^\s<>{}\])]+|'
    r'(?<![a-zA-Z0-9]):[A-Za-z_][A-Za-z0-9_]*|'
    r'%(?:\d+\$)?[sd]|(?<!&)#[A-Z0-9]+|#(?=\s)|'
    r'&[a-zA-Z0-9#]+;|'
    r'\b(?:Hi\.Events|API|CSV|SMS|PDF|QR|Stripe|SSO|MCP|OAuth|GDPR|JPY|UTC|VAT|ISO|Google|Apple Pay|Google Pay)\b'
)
ICU = re.compile(r'(\s*[\w.]+\s*,\s*(?:plural|selectordinal|select)\s*,)')
ARM = re.compile(r'\s*(?:offset:\s*\d+\s*)?(?:=[-\d]+|[\w-]+)\s*(?=\{)')

def braced_end(text, start):
    depth = 0
    for i in range(start, len(text)):
        if text[i] == '{':
            depth += 1
        if text[i] == '}':
            depth -= 1
            if not depth:
                return i
    return None

def pieces(text):
    index = 0
    while index < len(text):
        protected = KEEP.search(text, index)
        brace = text.find('{', index)
        if brace < 0 or (protected is not None and protected.start() <= brace):
            if protected is None:
                yield False, text[index:]
                break
            yield False, text[index:protected.start()]
            yield True, protected.group()
            index = protected.end()
            continue
        close = braced_end(text, brace)
        if close is None:
            yield False, text[index:]
            break
        yield False, text[index:brace]
        content = text[brace+1:close]
        head = ICU.match(content)
        if head:
            yield True, '{' + head.group()
            pos = head.end()
            while branch := ARM.match(content, pos):
                end = braced_end(content, branch.end())
                if end is None:
                    break
                yield True, branch.group() + '{'
                yield from pieces(content[branch.end()+1:end])
                yield True, '}'
                pos = end + 1
            yield True, content[pos:] + '}'
        else:
            yield True, text[brace:close+1]
        index = close + 1

def candidate(text):
    s = text.strip()
    has_words = re.search(r'[A-Za-z]{2}', s)
    code = re.fullmatch(r'[A-Z0-9_-]{2,}|[a-z0-9]+(?:[._/][a-z0-9]+)+', s)
    return s if has_words and not code else None

def original_bank():
    frontend = polib.pofile(ROOT / 'frontend/src/locales/en.po', check_for_duplicates=True)
    known = json.loads((WORK / 'backend_keys.json').read_text())
    php = json.loads((WORK / 'groups.json').read_text())
    return frontend, sorted(known), php

def parts_from(tree):
    for value in tree.values():
        if isinstance(value,dict):
            yield from parts_from(value)
        elif isinstance(value,str) and value:
            yield value

PH_PATTERN = re.compile(r'\{\{[^}]*\}\}|\{%.*?%\}|(?<![A-Za-z0-9]):[A-Za-z_][A-Za-z0-9_]*|%(?:\d+\$)?[sd]|</?[0-9]+>|</?[A-Za-z][^<>]*>|&[a-zA-Z0-9#]+;|https?://[^\s<>{}\])]+')

def integrity(source, target):
    def tokens(text):
        protected = Counter(PH_PATTERN.findall(text))
        for keep, bit in pieces(text):
            if not keep:
                continue
            if re.match(r"^\{[^\{]+\}$", bit) or ICU.match(bit[1:]) or bit.endswith('{') or bit.strip() in ('#','}'):
                protected[bit.strip()] += 1
        return protected
    return tokens(source) == tokens(target) and source.count('|') == target.count('|')

def read_batches():
    by_id = {}
    for group in ('public','operations','backend','shared'):
        for line in (WORK/'batches'/f'{group}.jsonl').read_text().splitlines():
            key, source, refs = json.loads(line)
            by_id[key]=(source, refs)
    results={}; invalid=[]; supplied=Counter()
    for output in sorted((WORK/'batches').glob('*.my.jsonl')):
        for line in output.read_text().splitlines():
            try:
                key, value = json.loads(line)
            except ValueError:
                continue
            if key not in by_id or not isinstance(value,str) or not value.strip():
                invalid.append((key,'invalid row'))
                continue
            source,refs=by_id[key]
            supplied[output.stem]+=1
            if not integrity(source,value):
                invalid.append((key,'placeholder or structured token mismatch',source,value))
                continue
            results[source] = value
    (WORK/'audit.json').write_text(json.dumps({'submitted':supplied,'invalid':invalid,'available':len(results)},ensure_ascii=False,indent=2))
    return results

def pipeline(args):
    frontend, backend, groups = original_bank()
    if not args.write:
        read_batches()
        return
    reviewed_batches = read_batches()
    def translate(text):
        manual = MANUAL.get(text)
        if manual is not None and integrity(text, manual):
            return manual
        if text in reviewed_batches:
            return reviewed_batches[text]
        parts = []
        missing = False
        for protected, bit in pieces(text):
            key = candidate(bit) if not protected else None
            if not key:
                parts.append(bit)
                continue
            value = MANUAL.get(key)
            if value is None:
                missing = True
                parts.append(bit)
                continue
            leading = bit[:len(bit)-len(bit.lstrip())]
            trailing = bit[len(bit.rstrip()):]
            parts.append(leading+value+trailing)
        result = ''.join(parts)
        if missing:
            return None
        def protected_tokens(value):
            return [token for protected, token in pieces(value) if protected]
        if protected_tokens(text) != protected_tokens(result):
            return None
        return result

    current = ROOT / 'frontend/src/locales/my.po'
    po = polib.pofile(current) if current.exists() else polib.POFile()
    old = {(x.msgid,x.msgctxt): x for x in po if not x.obsolete}
    po = polib.POFile(wrapwidth=0)
    po.metadata = dict(frontend.metadata, Language='my')
    po.metadata['Plural-Forms'] = 'nplurals=1; plural=0;'
    po.header = frontend.header
    counts = Counter()
    modules = {}
    for entry in frontend:
        if entry.obsolete:
            continue
        source = entry.msgstr or entry.msgid
        tr = translate(source)
        group = entry.occurrences[0][0] if entry.occurrences else 'unknown'
        group = '/'.join(group.split('/')[:4])
        status = 'fallback' if tr is None else 'invariant' if tr == source else 'translated'
        counts['frontend '+status] += 1
        modules.setdefault(group,Counter())[status]+=1
        flags = [x for x in entry.flags if x != 'fuzzy']
        po.append(polib.POEntry(msgid=entry.msgid,msgctxt=entry.msgctxt,occurrences=entry.occurrences,
                                msgstr=tr or '',comment=entry.comment,tcomment=entry.tcomment,flags=flags))
    for pair,entry in old.items():
        if po.find(pair[0], msgctxt=pair[1]) is None:
            po.append(entry)
    po.save(current)
    out = {}
    for key in backend:
        tr = translate(key)
        status = 'fallback' if tr is None else 'invariant' if tr == key else 'translated'
        counts['JSON '+status] += 1
        out[key] = key if tr is None else tr
    (ROOT / 'backend/lang/my.json').write_text(json.dumps(out,ensure_ascii=False,indent=4)+'\n')
    def php_quoted(text):
        return "'" + text.replace('\\','\\\\').replace("'","\\'") + "'"
    def php_array(tree,depth=0):
        indent = '    ' * depth
        lines = ['[']
        for key,value in tree.items():
            translated = translate(value) if isinstance(value,str) else None
            if isinstance(value,dict):
                render = php_array(value,depth+1)
            elif isinstance(value,list):
                render = '[]' if not value else '[' + ', '.join(php_quoted(item) for item in value) + ']'
            else:
                status = 'fallback' if translated is None else 'invariant' if translated == value else 'translated'
                counts['PHP '+status] += 1
                render = php_quoted(translated if translated is not None else value)
            lines.append(indent+'    '+php_quoted(key)+' => '+render+',')
        return '\n'.join([*lines,indent+']'])
    phpdir = ROOT / 'backend/lang/my'
    phpdir.mkdir(exist_ok=True)
    for group,tree in groups.items():
        (phpdir/group).write_text('<?php\n\nreturn '+php_array(tree)+';\n')
    (WORK/'counts.json').write_text(json.dumps({'total':counts,'modules':modules},ensure_ascii=False,indent=2))
    print(dict(counts),flush=True)

parser = argparse.ArgumentParser()
parser.add_argument('--write', action='store_true')
pipeline(parser.parse_args())
