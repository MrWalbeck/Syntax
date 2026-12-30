import { useRef, useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Download, RefreshCw } from 'lucide-react';
import { Button } from './ui';
import { appVersion } from '../content/about';
import { windowsDesktop } from '../lib/desktop';
import { compareVersions, pickRelease, RELEASES, type UpdateAsset, type UpdatePlatform } from '../lib/updates';

type Bridge = {
  version?: string;
  readReleases?: () => Promise<{ json?: string }>;
  openRelease?: (url: string) => Promise<void> | void;
};
type Plugin = {
  readReleases: () => Promise<{ json?: string }>;
  openRelease: (options: { url: string }) => Promise<void>;
};
declare global {
  interface Window { syntaxUpdates?: Bridge }
}

const native = registerPlugin<Plugin>('SyntaxUpdates');
type State = { kind: 'checking' } | { kind: 'current' } | { kind: 'failed' } | { kind: 'qa' } | { kind: 'available'; asset: UpdateAsset };

export function UpdateCard() {
  const platform: UpdatePlatform | null = windowsDesktop ? 'windows' : Capacitor.getPlatform() === 'android' ? 'android' : null;
  const [state, setState] = useState<State>();
  const [openFailed, setOpenFailed] = useState(false);
  const busy = useRef(false);
  if (!platform) return null;

  const check = async () => {
    if (busy.current) return;
    busy.current = true;
    setOpenFailed(false);
    setState({ kind: 'checking' });
    try {
      let installed: string;
      let payload: { json?: string } | undefined;
      if (platform === 'android') {
        const info = await App.getInfo();
        if (info.id !== 'com.rameez.syntax') {
          setState({ kind: 'qa' });
          return;
        }
        installed = info.version;
        payload = await native.readReleases();
      } else {
        installed = window.syntaxUpdates?.version ?? appVersion;
        payload = await window.syntaxUpdates?.readReleases?.();
      }
      if (!payload?.json) throw new Error('Update check unavailable');
      const asset = pickRelease(JSON.parse(payload.json), platform);
      if (!asset) throw new Error('No matching installer');
      setState(compareVersions(asset.version, installed) > 0 ? { kind: 'available', asset } : { kind: 'current' });
    } catch {
      setState({ kind: 'failed' });
    } finally {
      busy.current = false;
    }
  };

  const open = async (url: string) => {
    setOpenFailed(false);
    try {
      if (platform === 'android') await native.openRelease({ url });
      else if (window.syntaxUpdates?.openRelease) await window.syntaxUpdates.openRelease(url);
      else throw new Error('Browser unavailable');
    } catch {
      setOpenFailed(true);
    }
  };

  const installed = platform === 'windows' ? window.syntaxUpdates?.version || appVersion : appVersion;
  return (
    <section className="card screen-section update-card" aria-labelledby="syntax-updates-title">
      <div>
        <h2 id="syntax-updates-title">App updates</h2>
        <p className="caption">Installed: v{installed}. Checking contacts GitHub. Lessons and practice stay offline.</p>
      </div>
      <Button type="button" kind="secondary" onClick={() => void check()} disabled={state?.kind === 'checking'}>
        <RefreshCw size={16} />{state?.kind === 'checking' ? 'Checking…' : 'Check for updates'}
      </Button>
      <div aria-live="polite">
        {state?.kind === 'available' && <>
          <p><strong>Syntax {state.asset.version} is available.</strong></p>
          <p className="caption">{state.asset.name} · {(state.asset.size / 1e6).toFixed(1)} MB</p>
          <p className="caption">Back up your progress first. Your browser opens the download; you decide whether to install it.</p>
        </>}
        {state?.kind === 'current' && <p className="caption">No newer {platform === 'android' ? 'Android' : 'Windows'} release found.</p>}
        {state?.kind === 'failed' && <p className="caption">Couldn't check for updates right now. Try again or open GitHub releases.</p>}
        {state?.kind === 'qa' && <p className="caption">This test build does not use the public Android update channel.</p>}
        {openFailed && <p className="caption">Couldn't open your browser. Use the official Syntax GitHub releases page.</p>}
      </div>
      {state?.kind === 'available' && <Button type="button" kind="secondary" onClick={() => void open(state.asset.url)}><Download size={16} />Open download in browser</Button>}
      {state?.kind === 'failed' && <Button type="button" kind="ghost" onClick={() => void open(RELEASES)}><Download size={16} />Open GitHub releases</Button>}
    </section>
  );
}
