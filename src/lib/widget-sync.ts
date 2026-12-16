import { Capacitor, registerPlugin } from '@capacitor/core';
import { currentStreak, levelFor, localDay, score } from './study';
import type { Data } from '../store/data';
export interface WidgetData {day:string;streak:number;goal:number;progress:number;xp:number;level:number;questions:number}
const bridge=registerPlugin<{updateWidgets:(x:{data:WidgetData})=>Promise<void>;appearance:(x:{dark:boolean})=>Promise<void>}>('WidgetBridge');
export function syncWidgets(d:Data,lessons:number){if(!Capacitor.isNativePlatform())return;const day=localDay();void bridge.updateWidgets({data:{day,streak:currentStreak(d.progress.days),goal:Math.min(100,score(d.progress.seconds[day]??0,d.profile.goal*60)),progress:score(d.progress.completed.length,lessons),xp:d.progress.xp,level:levelFor(d.progress.xp),questions:d.answers.length}}).catch(()=>{});}
export function syncAppearance(dark:boolean){if(Capacitor.isNativePlatform())void bridge.appearance({dark}).catch(()=>{});}
