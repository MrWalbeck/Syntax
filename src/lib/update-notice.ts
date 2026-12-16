// One-time note after an in-place update confirms learner data carried over.
// A stored version equal to the running one needs nothing. A first run on
// this device (no stored version and no pre-existing data at boot) is marked
// silently. Anything else means this launch followed an update, so say the
// data is intact. 1.4.0 never wrote the key, so a returning device with no
// key is still an update.
export const updateNoticeKey = 'syntax.seenVersion';
export type UpdateNotice = 'show' | 'mark' | 'none';

export function updateNoticeFor(seen: string | null, current: string, returning: boolean): UpdateNotice {
 if (seen === current) return 'none';
 if (seen === null && !returning) return 'mark';
 return 'show';
}
