import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { useData } from '../store/data';
export function download(name:string,blob:Blob){const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);}
export async function shareText(name:string,text:string,mime='text/plain'){
 if(!Capacitor.isNativePlatform()){download(name,new Blob([text],{type:mime}));return;}
 const {uri}=await Filesystem.writeFile({path:name,data:text,directory:Directory.Cache,encoding:Encoding.UTF8});
 await Share.share({title:name,files:[uri],dialogTitle:'Share from Syntax'});
}
export async function shareImage(name:string,data:string){
 if(!Capacitor.isNativePlatform()){const blob=await (await fetch(data)).blob();download(name,blob);return;}
 const {uri}=await Filesystem.writeFile({path:name,data:data.split(',')[1],directory:Directory.Cache});await Share.share({title:name,files:[uri],dialogTitle:'Share from Syntax'});
}
// The debug build has no published Play listing. Share a text description without inventing a store link.
export async function shareApp(){const options={title:'Syntax',text:'Syntax · Learn. Analyze. Excel. A free offline app for English syntax.'};if(Capacitor.isNativePlatform())await Share.share(options);else if(navigator.share)await navigator.share(options);else if(navigator.clipboard)await navigator.clipboard.writeText(options.text);else await shareText('syntax.txt',options.text);}
export async function reminder(time:string){
 if(!Capacitor.isNativePlatform()){if(time)throw new Error('Reminders are available on Android.');return;}
 if(time){const response=await LocalNotifications.requestPermissions();if(response.display!=='granted')throw new Error('Allow Syntax notifications in Android Settings to set a reminder.');}
 await LocalNotifications.cancel({notifications:[{id:31415}]});
 if(time){const [hour,minute]=time.split(':').map(Number);await LocalNotifications.schedule({notifications:[{id:31415,title:'A little Syntax today?',body:'Open Syntax for a lesson, quiz or flashcard review.',schedule:{on:{hour,minute},allowWhileIdle:false}}]});}
}
let audio:AudioContext|undefined;
export function answerFeedback(correct:boolean){const {haptics,sound}=useData.getState().data.settings;
 if(haptics&&Capacitor.isNativePlatform())void Haptics.notification({type:correct?NotificationType.Success:NotificationType.Error}).catch(()=>{});
 if(sound){try{audio??=new AudioContext();void audio.resume();const tone=audio.createOscillator(),gain=audio.createGain(), t=audio.currentTime;tone.frequency.value=correct?622:254;gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);tone.connect(gain);gain.connect(audio.destination);tone.start(t);tone.stop(t+.17);}catch { /* device may not have audio */ }}
}
