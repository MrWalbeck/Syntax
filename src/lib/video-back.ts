// Android Back is a Capacitor event, not a browser escape key. Give an expanded
// player priority over generic dialogs and over lesson history changes.
export function dismissFullscreenVideo(container:Document=document):boolean{
 const expanded=container.querySelector('dialog.offline-video[data-video-fullscreen="true"][open]');
 if(expanded){expanded.dispatchEvent(new Event('cancel',{cancelable:true}));return true;}
 const webFullscreen=container.fullscreenElement;
 if(webFullscreen?.closest('.offline-video')){void container.exitFullscreen().catch(()=>{});return true;}
 return false;
}
