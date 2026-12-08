#!/usr/bin/env python3
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import zipfile

BASE = '6ec8a7915d9e4eb00c12475849ec2e481760226a'
KIT = 'localization-kit/burmese'
LOCKS = {'backend/composer.lock', 'frontend/package.json', 'frontend/yarn.lock'}
BUILD_PATHS = {'Dockerfile.burmese', 'docker/all-in-one/compose.burmese-local.yml', 'docker/all-in-one/nginx/nginx.conf'}
RESOURCE_PREFIXES = ('backend/lang/my', 'frontend/public/fonts/NotoSansMyanmar-', 'backend/resources/fonts/NotoSansMyanmar-')
RESOURCE_FILES = {'frontend/src/locales/my.po', 'frontend/src/locales/my.js'}
LICENCES = {'LICENCE': 'Hi.Events-LICENCE', 'frontend/public/fonts/NotoSansMyanmar-OFL.txt': 'NotoSansMyanmar-OFL.txt'}


def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args])


def source_file(repo, sha, path):
    return git(repo, 'show', f'{sha}:{path}')


def category(path):
    if path in RESOURCE_FILES or path.startswith('backend/lang/'):
        return 'catalog'
    if path.startswith(RESOURCE_PREFIXES):
        return 'font'
    if path.startswith('e2e/'):
        return 'test'
    if path in BUILD_PATHS:
        return 'deployment'
    if 'locales.ts' in path or 'lingui.config' in path or path.endswith('/Locale.php'):
        return 'locale registry'
    return 'runtime integration'


def export(repo, revision, output):
    sha = git(repo, 'rev-parse', '--verify', revision + '^{commit}').decode().strip()
    git(repo, 'merge-base', '--is-ancestor', BASE, sha)
    patch_paths = git(repo, 'diff', '--name-only', '-z', BASE, sha, '--',
                      'backend', 'e2e', 'frontend', *sorted(BUILD_PATHS)).decode().split('\0')
    paths = sorted(path for path in patch_paths if path and path not in LOCKS)
    if not RESOURCE_FILES.issubset(paths) or not BUILD_PATHS.issubset(paths):
        raise ValueError('The source lacks the Burmese catalogs or deployment files')
    patch_name = 'patches/hi-events-burmese-v2.2.0.patch'
    files = {patch_name: git(repo, 'diff', '--binary', '--full-index', BASE, sha, '--', *paths)}
    for name in git(repo, 'ls-tree', '-r', '--name-only', sha, '--', KIT).decode().splitlines():
        path = name.removeprefix(KIT + '/')
        if any(path.startswith(prefix) for prefix in ('patches/', 'resources/', 'LICENSES/')):
            continue
        if path in ('manifest.json', 'SHA256SUMS'):
            continue
        files[path] = source_file(repo, sha, name)
    for name in git(repo, 'ls-tree', '-r', '--name-only', sha, '--',
                    'examples/customization/my-brand').decode().splitlines():
        files[name] = source_file(repo, sha, name)
    for name, dest in LICENCES.items():
        files['LICENSES/' + dest] = source_file(repo, sha, name)
    inventory = []
    for path in paths:
        source = source_file(repo, sha, path)
        digest = hashlib.sha256(source).hexdigest()
        inventory.append({'path': path, 'category': category(path), 'source_sha256': digest})
        if path in RESOURCE_FILES or path.startswith(RESOURCE_PREFIXES):
            files['resources/' + path] = source
    files['manifest.json'] = (json.dumps({
        'format': 1,
        'upstream_version': 'v2.2.0',
        'upstream_revision': BASE,
        'source_revision': sha,
        'status': 'Cloud-Pending',
        'patch': patch_name,
        'excluded_dependency_updates': sorted(LOCKS),
        'files': inventory,
    }, ensure_ascii=False, indent=2) + '\n').encode()
    files['SHA256SUMS'] = ''.join(f'{hashlib.sha256(data).hexdigest()}  {name}\n'
                                  for name, data in sorted(files.items())).encode()
    name = f'hi-events-burmese-localization-kit-v2.2.0-{sha[:10]}'
    output.mkdir(parents=True, exist_ok=True)
    directory = output / name
    archive = output / (name + '.zip')
    if directory.exists() or archive.exists():
        raise ValueError(f'An export already exists for {sha[:10]}')
    directory.mkdir()
    with zipfile.ZipFile(archive, 'x', zipfile.ZIP_DEFLATED) as full:
        for relative, data in sorted(files.items()):
            target = directory / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            info = zipfile.ZipInfo(f'{name}/{relative}')
            info.external_attr = (0o100755 if relative.endswith('.sh') else 0o100644) << 16
            full.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
            if relative.endswith('.sh'):
                target.chmod(0o755)
    print(archive)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Export the Burmese kit from reviewed Git sources.')
    parser.add_argument('--repo', default=Path.cwd(), type=Path)
    parser.add_argument('--revision', default='HEAD')
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    try:
        export(args.repo, args.revision, args.output)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
