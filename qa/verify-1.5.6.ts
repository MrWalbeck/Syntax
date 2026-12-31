import { decode, encode } from '../src/store/data';
import { pickRelease, compareVersions } from '../src/lib/updates';

// 1. The live release list, as the app will see it.
const res = await fetch('https://api.github.com/repos/MrWalbeck/Syntax/releases?per_page=10', { headers: { Accept: 'application/vnd.github+json' } });
const raw = await res.json();
for (const platform of ['android', 'windows'] as const) {
  const asset = pickRelease(raw, platform);
  console.log(platform, asset ? `${asset.version} ${asset.name} ${(asset.size / 1e6).toFixed(1)}MB` : 'none',
    asset ? `newer=${compareVersions(asset.version, '1.5.5') > 0}` : '');
}

// 2. A 1.5.5 learner's data, including the blank tree 1.5.5 could save.
const shipped = {
  appName: 'Syntax', schema: 1, version: '1.5.5', developer: 'Syed Rameez Haider Rizvi', exportedAt: new Date().toISOString(),
  data: {
    profile: { name: 'Rameez', avatar: 0, level: 'Beginner', goal: 10, setup: true },
    settings: { theme: 'dark', size: 'm', motion: false, haptics: true, sound: false, reminder: '' },
    progress: { xp: 1240, completed: ['u1l1'], positions: { u2l1: 2 }, lastLesson: 'u2l1', seconds: {}, days: [], streakBest: 9, daily: [], built: [] },
    notes: [{ id: 'n1', title: 'Noun phrases', body: 'Head noun decides the type.', updated: Date.now() }],
    bookmarks: ['t001'], history: ['The boy reads a book.'], favorites: [], custom: [], reviews: {}, answers: [],
    blankTree: { title: 'The small black cat followed me.', labels: ['NP', 'Det', 'N', '', '', '', ''], parents: [-1, 0, 0, 1, 1, 2, 2] },
  },
};
type WithTree = ReturnType<typeof decode> & { blankTree?: { title: string; labels: string[]; parents: number[] } };
const loaded = decode(JSON.stringify(shipped));
const kept = (loaded as WithTree).blankTree;
console.log('blank tree kept:', !!kept, kept?.title, kept?.labels.slice(0, 3).join('/'), 'parents:', kept?.parents?.join(','));
console.log('notes kept:', loaded.notes.length, 'bookmarks:', loaded.bookmarks.length, 'xp:', loaded.progress.xp);
const again = decode(encode(loaded));
console.log('round trip stable:', JSON.stringify((again as WithTree).blankTree) === JSON.stringify(kept));
// A broken blank tree must not take the whole backup down with it.
const broken = JSON.parse(JSON.stringify(shipped));
broken.data.blankTree = { title: '', labels: [], parents: [0] };
const salvaged = decode(JSON.stringify(broken));
console.log('broken tree dropped, rest kept:', (salvaged as WithTree).blankTree === undefined && salvaged.notes.length === 1);
