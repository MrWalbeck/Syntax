import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { Seg } from './ui';
import { readVideoSpeed, rememberVideoSpeed, VIDEO_SPEEDS, videoSpeedLabels, type VideoSpeed } from '../lib/playback';

type Props={
 src:string;poster:string;label:string;
 videoRef?:React.RefObject<HTMLVideoElement>;
 onLoadedMetadata?:(event:SyntheticEvent<HTMLVideoElement>)=>void;
 onError?:()=>void;
};

// Keep one video element in one place. Only its dialog moves into the top layer,
// so closing fullscreen never reloads the clip or changes the route.
export function OfflineVideo({src,poster,label,videoRef,onLoadedMetadata,onError}:Props){
 const shell=useRef<HTMLDialogElement>(null), toggle=useRef<HTMLButtonElement>(null);
 const [expanded,setExpanded]=useState(false);
 const [rate,setRate]=useState<VideoSpeed>(readVideoSpeed);
 useEffect(()=>{const player=shell.current?.querySelector('video');if(player)player.playbackRate=rate;},[rate,src]);
 const chooseRate=(value:VideoSpeed)=>{rememberVideoSpeed(value);setRate(value);};
 useEffect(()=>{
  const d=shell.current;if(!d)return;
  const cancel=(event:Event)=>{
   if(d.dataset.videoFullscreen!=='true')return;
   event.preventDefault();
   delete d.dataset.videoFullscreen;
   if(d.open&&d.classList.contains('player-modal-open')){d.close();d.show();}
   d.classList.remove('player-modal-open');setExpanded(false);
   toggle.current?.focus({preventScroll:true});
  };
  d.addEventListener('cancel',cancel);
  return()=>{d.removeEventListener('cancel',cancel);};
 },[]);
 function changeFullscreen(){
  const d=shell.current;if(!d)return;
  if(d.dataset.videoFullscreen==='true'){d.dispatchEvent(new Event('cancel',{cancelable:true}));return;}
  d.dataset.videoFullscreen='true';
  if(typeof d.showModal==='function'){
   try{if(d.open)d.close();d.showModal();d.classList.add('player-modal-open');}
   catch{if(!d.open)d.show();}
  }
  setExpanded(true);toggle.current?.focus({preventScroll:true});
 }
 return <dialog open ref={shell} className="offline-video" role={expanded?'dialog':'group'} aria-modal={expanded||undefined} aria-label={label}>
  <div className="offline-video-actions"><button type="button" className="offline-video-expand" onClick={changeFullscreen} ref={toggle} aria-pressed={expanded}>
   {expanded?<Minimize size={17}/>:<Maximize size={17}/>}<span>{expanded?'Exit fullscreen':'Fullscreen'}</span>
  </button></div>
  <video ref={videoRef} key={src} className="tutorial-video" controls playsInline preload="metadata" disableRemotePlayback disablePictureInPicture controlsList="nofullscreen noremoteplayback" aria-label={label} src={src} poster={poster} onLoadedMetadata={event=>{event.currentTarget.playbackRate=rate;onLoadedMetadata?.(event);}} onError={onError}>
   Your device does not support video playback. Read the transcript below.
  </video>
  <div className="lesson-audio offline-video-speed"><p className="caption">Playback speed</p><Seg label="Playback speed" value={rate} values={VIDEO_SPEEDS} labels={videoSpeedLabels} set={chooseRate}/></div>
 </dialog>;
}
