export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const daysAgo = (i: number, now = new Date()) => { const d = new Date(now); d.setDate(d.getDate()-i); return localDay(d); };
export function currentStreak(days: string[], now = new Date()) {
 const set = new Set(days); const start = set.has(localDay(now)) ? 0 : 1;
 let i = start; while (set.has(daysAgo(i,now))) i++;
 return i-start;
}
export function bestStreak(days: string[]) { let best = 0, run = 0, prev = 0; for (const d of [...new Set(days)].sort()) { const t = Date.parse(d); run = t-prev === 86400000 ? run+1 : 1; best = Math.max(best,run); prev=t; } return best; }
export const levelFor = (xp:number) => 1 + Math.floor(xp/250);
export const score = (correct: number, total: number) => total ? Math.round(100*correct/total) : 0;
export const gradeXp = (correct:boolean, difficulty:1|2|3) => correct ? difficulty*5 : 0;
export type Rating = 'Again'|'Hard'|'Good'|'Easy';
export type Review = {due:number; interval:number; ease:number; repetitions:number};
export function schedule(r: Review|undefined, rating: Rating, now=Date.now()): Review {
 const M = 60000, D = 1440*M, ease = r?.ease ?? 2.5, count = r?.repetitions ?? 0, days = r?.interval ?? 0;
 if (rating === 'Again') return {due:now+M, interval:0, ease:Math.max(1.3,ease-.2),repetitions:0};
 if (rating === 'Hard' && !count) return {due:now+10*M,interval:0,ease:Math.max(1.3,ease-.15),repetitions:0};
 const interval = rating==='Easy' ? (count ? Math.ceil(days*ease*1.3) : 4) : rating==='Hard' ? Math.max(days+1, Math.ceil(days*1.2)) : count===0 ? 1 : count===1 ? 6 : Math.ceil(days*ease);
 return {due:now+interval*D,interval,ease:rating==='Easy'?ease+.15:rating==='Hard'?Math.max(1.3,ease-.15):ease,repetitions:count+1};
}
