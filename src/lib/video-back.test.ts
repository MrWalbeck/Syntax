import { describe, expect, it, vi } from 'vitest';
import { dismissFullscreenVideo } from './video-back';

const asDocument=(value:object)=>value as Document;

describe('fullscreen video Back dispatch',()=>{
 it('consumes Back and dispatches cancel only while an app-owned video is fullscreen',()=>{
  const receive=vi.fn();const dialog=new EventTarget();dialog.addEventListener('cancel',receive);
  const doc=asDocument({querySelector:vi.fn().mockReturnValueOnce(dialog).mockReturnValueOnce(null),fullscreenElement:null});
  expect(dismissFullscreenVideo(doc)).toBe(true);expect(receive).toHaveBeenCalledOnce();expect(receive.mock.calls[0][0].cancelable).toBe(true);
  expect(dismissFullscreenVideo(doc)).toBe(false);
 });
 it('handles actual DOM fullscreen for this player but leaves unrelated fullscreen alone',()=>{
  const exit=vi.fn().mockResolvedValue(undefined);const contains=vi.fn().mockReturnValueOnce({}).mockReturnValueOnce(null);
  const doc=asDocument({querySelector:()=>null,fullscreenElement:{closest:contains},exitFullscreen:exit});
  expect(dismissFullscreenVideo(doc)).toBe(true);expect(exit).toHaveBeenCalledOnce();expect(dismissFullscreenVideo(doc)).toBe(false);
 });
});
