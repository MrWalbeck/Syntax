// Playback speed is a device preference, not course data, so it lives in
// localStorage like the audio language choice and survives in-place updates.
export const VIDEO_SPEEDS = [0.75, 1, 1.25, 1.5] as const;
export type VideoSpeed = (typeof VIDEO_SPEEDS)[number];
export const videoSpeedKey = 'syntax.videoSpeed';
export const videoSpeedLabels: readonly string[] = ['0.75×', '1×', '1.25×', '1.5×'];

export function parseVideoSpeed(raw: string | null): VideoSpeed {
 const value = raw === null ? Number.NaN : Number(raw);
 return (VIDEO_SPEEDS as readonly number[]).includes(value) ? (value as VideoSpeed) : 1;
}

export function readVideoSpeed(storage: Pick<Storage, 'getItem'> = localStorage): VideoSpeed {
 try { return parseVideoSpeed(storage.getItem(videoSpeedKey)); } catch { return 1; }
}

export function rememberVideoSpeed(speed: VideoSpeed, storage: Pick<Storage, 'setItem'> = localStorage): void {
 try { storage.setItem(videoSpeedKey, String(speed)); } catch { /* The speed still applies to this player. */ }
}
