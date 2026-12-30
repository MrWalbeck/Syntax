// Public update check. The app compares its own version with the installers
// published on GitHub releases. Nothing about the learner is sent.
export const RELEASES = 'https://github.com/MrWalbeck/Syntax/releases';

export type UpdatePlatform = 'android' | 'windows';
export type UpdateAsset = { version: string; name: string; size: number; url: string };

const VERSION = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
const record = (value: unknown): Record<string, unknown> | null =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

export function parseVersion(version: string): number[] {
  if (!VERSION.test(version)) throw new Error('Invalid release version');
  return version.split('.').map(Number);
}

export function compareVersions(left: string, right: string): number {
  const a = parseVersion(left);
  const b = parseVersion(right);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

// Only a published release whose tag, asset name, download URL and size all agree
// counts as an installer we would send a student to.
export function pickRelease(raw: unknown, platform: UpdatePlatform): UpdateAsset | null {
  if (!Array.isArray(raw) || raw.length > 10) throw new Error('Invalid release response');
  let best: UpdateAsset | null = null;
  for (const entry of raw) {
    const release = record(entry);
    if (!release || release.draft !== false || release.prerelease !== false) continue;
    if (typeof release.tag_name !== 'string' || !Array.isArray(release.assets) || release.assets.length > 100) continue;
    const version = release.tag_name.slice(1);
    if (!release.tag_name.startsWith('v') || !VERSION.test(version)) continue;
    if (release.html_url !== `${RELEASES}/tag/v${version}`) continue;
    const name = `Syntax-${version}-${platform === 'android' ? 'Android.apk' : 'Windows-x64-Setup.exe'}`;
    const url = `${RELEASES}/download/v${version}/${name}`;
    const matches = release.assets
      .map(record)
      .filter(asset => asset?.name === name && asset.browser_download_url === url && asset.state === 'uploaded' && typeof asset.size === 'number' && Number.isSafeInteger(asset.size) && asset.size > 0);
    if (matches.length !== 1) continue;
    const size = matches[0]!.size as number;
    if (!best || compareVersions(version, best.version) > 0) best = { version, name, size, url };
  }
  return best;
}
