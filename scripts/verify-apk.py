"""Fail closed on release signing, package, version, permission or payload mismatch."""
import argparse
from hashlib import sha256
import os
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile


def need(ok, message):
    if not ok:
        raise SystemExit(message)


def tool(name, *args):
    return subprocess.check_output([str(tools / name), *map(str, args)], text=True, stderr=subprocess.STDOUT)


def metadata(apk):
    text = tool('aapt', 'dump', 'badging', apk)
    package = next((line for line in text.splitlines() if line.startswith('package: ')), '')
    values = dict(re.findall(r"(\w+)='([^']*)'", package))
    need(all(key in values for key in ('name', 'versionCode', 'versionName')), f'Invalid Android package metadata in {apk}')
    return text, values['name'], int(values['versionCode']), values['versionName']


def fingerprint(apk):
    try:
        check = tool('apksigner', 'verify', '--verbose', '--print-certs', apk)
    except subprocess.CalledProcessError as error:
        raise SystemExit(f'APK signature verification failed: {error.output}') from None
    found = re.findall(r'^Signer #\d+ certificate SHA-256 digest: ([0-9a-fA-F]{64})\s*$', check, re.M)
    need(len(found) == 1, f'Expected exactly one verified signer in {apk}, found {len(found)}')
    return found[0].lower()


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('apk', type=Path)
parser.add_argument('dist', type=Path)
mode = parser.add_mutually_exclusive_group(required=True)
mode.add_argument('--unsigned', action='store_true', help='inspect unsigned build output, not an installer or verified release')
mode.add_argument('--debug', action='store_true', help='verify a developer-only debug build; not a release')
mode.add_argument('--qa', action='store_true', help='verify the side-by-side test APK; not a release')
mode.add_argument('--signer', help='known SHA-256 of the release certificate, with or without colons')
parser.add_argument('--previous', type=Path, help='exact older distributed APK for an in-place update check')
a = parser.parse_args()
need(not a.previous or bool(a.signer) or a.qa, '--previous requires a known release --signer or --qa')
sdk = os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
need(sdk, 'Set ANDROID_HOME or ANDROID_SDK_ROOT')
tools = Path(sdk) / 'build-tools' / '34.0.0'
need(tools.is_dir(), 'Install Android Build Tools 34.0.0')
root = Path(__file__).resolve().parents[1]
gradle = (root / 'android/app/build.gradle').read_text()
expected_code = int(re.search(r'\bversionCode\s+(\d+)', gradle)[1])
expected_name = re.search(r'\bversionName\s+"([^"]+)"', gradle)[1]
    
badging, identity, code, name = metadata(a.apk)
expected_id = 'com.rameez.syntax.qa' if a.qa else 'com.rameez.syntax'
need((identity, code, name) == (expected_id, expected_code, expected_name), f'Unexpected APK identity or version: {identity} {name} ({code})')
need("sdkVersion:'24'" in badging and "targetSdkVersion:'34'" in badging, 'Unexpected Android platform levels')
need('android.permission.INTERNET' in badging, 'Internet permission is needed for the update check')
need(('application-debuggable' in badging) == (a.debug or a.qa), 'Unexpected debug flag')
manifest = tool('aapt', 'dump', 'xmltree', a.apk, 'AndroidManifest.xml')
expected_label = 'Syntax'
need(f"application-label:'{expected_label}'" in badging, f'Missing launcher label {expected_label}')
expected_scheme='syntax-qa' if a.qa else 'syntax'
wrong_scheme='syntax' if a.qa else 'syntax-qa'
need(re.search(rf'android:scheme[^\n]*="{expected_scheme}"', manifest) is not None and re.search(rf'android:scheme[^\n]*="{wrong_scheme}"', manifest) is None, 'APK deep-link scheme collides or is missing')
need(f'"{identity}.fileprovider"' in manifest, 'FileProvider authority is not isolated')
need('Syntax QA' not in manifest, 'Unexpected visible QA naming in manifest')
for expected in ('StreakWidget', 'TipWidget', 'ProgressWidget', 'practice', 'screenOrientation'):
    need(expected in manifest, f'Missing Android manifest entry: {expected}')

if not a.unsigned:
    actual = fingerprint(a.apk)
    if a.signer:
        pinned = a.signer.replace(':', '').lower()
        need(re.fullmatch('[0-9a-f]{64}', pinned) is not None, '--signer must be a SHA-256 certificate fingerprint')
        need(actual == pinned, f'Signer fingerprint mismatch: found {actual}')
    print(f'Verified signer SHA-256: {actual}')
    if a.previous:
        _, old_identity, old_code, _ = metadata(a.previous)
        old_signer = fingerprint(a.previous)
        need(old_identity == identity, 'Previous APK has a different application ID')
        need(old_signer == actual, 'Previous APK has a different certificate: stop and use the backup migration path')
        need(old_code < code, f'Candidate version code {code} must be higher than previous {old_code}')
        print(f'Verified installer identity for {old_code} → {code}; device and data tests are still required')

with ZipFile(a.apk) as pack:
    prefix = 'assets/public/'
    local = {str(f.relative_to(a.dist).as_posix()) for f in a.dist.rglob('*') if f.is_file()}
    need(bool(local), 'No production web assets found in dist')
    names = pack.namelist()
    remote = {path[len(prefix):] for path in names if path.startswith(prefix) and not path.endswith('/')}
    need(remote - local <= {'cordova.js', 'cordova_plugins.js'} and local <= remote,
         f'Unexpected asset set; extra: {remote - local}; missing: {local - remote}')
    for name in remote - local:
        payload = pack.read(prefix + name)
        need(payload == b'' or (name == 'cordova_plugins.js' and len(payload) < 200), f'Unexpected generated asset: {name}')
    for name in local:
        need(pack.read(prefix + name) == (a.dist / name).read_bytes(), f'Web asset bytes differ: {name}')
    dex = b''.join(pack.read(path) for path in names if re.fullmatch(r'classes\d*\.dex', path))
    need(b'WidgetBridge' in dex, 'Widget bridge is missing')
    resources = tool('aapt', 'dump', 'resources', a.apk)
    for variant in ('progress', 'streak', 'tip'):
        need(f'drawable/syntax_widget_preview_{variant}' in resources, f'Missing {variant} widget picker art')

with a.apk.open('rb') as payload:
    checksum = sha256()
    for data in iter(lambda: payload.read(1 << 20), b''):
        checksum.update(data)
print(f'{identity} {expected_name} ({code}), {len(local)} matching web assets, INTERNET permission for the update check only')
print(f'APK SHA-256: {checksum.hexdigest()}')
if a.unsigned:
    print('Unsigned build inspection only; do not install or distribute.')
if a.qa:
    print('Side-by-side QA debug APK, not an update for the production app.')
