#!/usr/bin/env python3
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile


def git(target, *args, data=None, index=None):
    env = os.environ.copy()
    if index:
        env['GIT_INDEX_FILE'] = str(index)
    proc = subprocess.run(['git', '-C', str(target), *args], input=data,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env)
    if proc.returncode:
        raise ValueError(proc.stderr.decode(errors='replace').strip() or 'Git command failed: ' + args[0])
    return proc.stdout


def verified_kit(kit):
    expected = {}
    for line in (kit / 'SHA256SUMS').read_text(encoding='utf-8').splitlines():
        checksum, name = line.split('  ', 1)
        path = Path(name)
        if path.is_absolute() or '..' in path.parts or '\\' in name or name in expected:
            raise ValueError(f'Invalid checksum path: {name}')
        if not re.fullmatch(r'[0-9a-f]{64}', checksum):
            raise ValueError(f'Invalid checksum: {name}')
        file = kit / path
        if not file.is_file() or kit not in file.resolve().parents:
            raise ValueError(f'Missing or escaping kit file: {name}')
        if hashlib.sha256(file.read_bytes()).hexdigest() != checksum:
            raise ValueError(f'Checksum mismatch: {name}')
        expected[name] = checksum
    manifest_name = 'manifest.json'
    if manifest_name not in expected:
        raise ValueError('The manifest is missing from SHA256SUMS')
    manifest = json.loads((kit / manifest_name).read_bytes())
    for field in ('upstream_revision', 'source_revision'):
        if not re.fullmatch(r'[0-9a-f]{40}', manifest[field]):
            raise ValueError(f'Invalid manifest field: {field}')
    if manifest['format'] != 1 or manifest['patch'] not in expected:
        raise ValueError('Unsupported manifest format or unchecked patch')
    return manifest, (kit / manifest['patch']).read_bytes()


def installed_tree(target, base, patch):
    with tempfile.TemporaryDirectory(prefix='burmese-git-index-') as workspace:
        index = Path(workspace) / 'index'
        git(target, 'read-tree', base, index=index)
        git(target, 'apply', '--cached', '--check', '-', data=patch, index=index)
        git(target, 'apply', '--cached', '-', data=patch, index=index)
        return git(target, 'write-tree', index=index).decode().strip()


def commit_patch(target, patch, message):
    git(target, 'apply', '--index', '--check', '-', data=patch)
    git(target, 'apply', '--index', '-', data=patch)
    try:
        return git(target, '-c', 'user.name=Hi.Events Localization Kit',
                   '-c', 'user.email=localization-kit@localhost', 'commit',
                   '--no-gpg-sign', '-m', message).decode().strip()
    except ValueError:
        git(target, 'apply', '--index', '--reverse', '-', data=patch)
        raise


def run(args):
    target = Path(args.target).resolve()
    root = Path(git(target, 'rev-parse', '--show-toplevel').decode().strip()).resolve()
    if root != target:
        raise ValueError('--target must be the Git checkout root')
    if git(target, 'status', '--porcelain=v1', '--untracked-files=all'):
        raise ValueError('The target has changes. Commit or set them aside before using the kit.')
    head = git(target, 'rev-parse', 'HEAD').decode().strip()
    tree = git(target, 'rev-parse', 'HEAD^{tree}').decode().strip()
    state_path = target / git(target, 'rev-parse', '--git-path', 'hievents-burmese-kit.json').decode().strip()
    state = json.loads(state_path.read_text(encoding='utf-8')) if state_path.exists() else None
    if state and state['head'] != head:
        raise ValueError('The checkout has diverged from the last kit operation. Use the manual guide.')
    if args.action == 'rollback':
        if not state or len(state['history']) < 2:
            raise ValueError('There is no kit installation or update to roll back')
        history = state['history'][:-1]
        desired = history[-1]['tree']
        base = state['base']
        message = 'Roll back the Burmese localization kit'
    else:
        manifest, patch = verified_kit(Path(args.kit).resolve())
        base = manifest['upstream_revision']
        if (state and state['base'] != base) or (not state and head != base):
            raise ValueError(f'The kit targets Hi.Events {base}; this checkout has a different upstream.')
        desired = installed_tree(target, base, patch)
        history = list(state['history']) if state else [{'tree': tree, 'source': None}]
        updated = len(history) > 1
        if args.action == 'verify':
            if not updated or tree != desired:
                raise ValueError('The installed tree does not match this kit')
            print(f'Kit checksums and installed tree verified: {head}')
            return
        if (args.action == 'install' and updated) or (args.action == 'update' and not updated):
            raise ValueError('Use update for an installed kit and install for an upstream checkout.')
        if tree == desired:
            print('This localization tree is already present')
            return
        history.append({'tree': desired, 'source': manifest['source_revision']})
        message = f"{args.action.capitalize()} Burmese localization ({manifest['source_revision'][:12]})"

    delta = git(target, 'diff', '--binary', '--full-index', tree, desired)
    git(target, 'apply', '--index', '--check', '-', data=delta)
    if args.dry_run:
        print(f'Dry run passed: {message}')
        return
    if not state:
        git(target, 'update-ref', 'refs/hievents-burmese/pre-install', head)
    print(commit_patch(target, delta, message))
    new_head = git(target, 'rev-parse', 'HEAD').decode().strip()
    temporary = state_path.with_suffix('.tmp')
    temporary.write_text(json.dumps({'base': base, 'head': new_head, 'history': history}, indent=2) + '\n',
                         encoding='utf-8')
    temporary.replace(state_path)
    print(f'Localization tree verified at {new_head}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Apply or roll back a verified Hi.Events Burmese localization kit.')
    parser.add_argument('action', choices=('install', 'verify', 'update', 'rollback'))
    parser.add_argument('--target', required=True)
    parser.add_argument('--kit', default=Path(__file__).resolve().parents[1])
    parser.add_argument('--dry-run', action='store_true')
    try:
        run(parser.parse_args())
    except (OSError, ValueError, KeyError) as error:
        sys.exit(str(error))
