import { describe, expect, it } from 'vitest';
import clips from '../content/lesson-videos.json';
import { LESSONS } from '../content/lessons';
import { treeById } from '../content/examples';
import { leaves, parseBracket, validateTree } from './tree';
import { tokenize } from './parser';

describe('lesson video content',()=>{
 it('attaches clips to distinct real lessons throughout all four units',()=>{
  const ids=clips.map(c=>c.lesson);expect(ids).toHaveLength(8);expect(new Set(ids).size).toBe(ids.length);
  expect([...new Set(ids.map(id=>LESSONS.find(l=>l.id===id)?.unit))].sort()).toEqual([1,2,3,4]);
 });
 it.each(clips)('%s uses readable segments with valid trees and highlights',clip=>{
  expect(clip.scenes.length).toBeGreaterThanOrEqual(3);expect(clip.scenes.length).toBeLessThanOrEqual(4);const total=clip.scenes.reduce((acc,s)=>acc+s.seconds,0);expect(total).toBeGreaterThan(20);expect(total).toBeLessThan(75);
  for(const scene of clip.scenes){
   expect(scene.caption).not.toMatch(/@|Syed Rameez/i);
   expect(scene.seconds*3).toBeGreaterThanOrEqual(scene.caption.split(/\s+/).length);
   const data='tree' in scene&&scene.tree?treeById(scene.tree):'bracket' in scene&&scene.bracket?scene:undefined;
   if(!data){expect('compare' in scene&&scene.compare).toBe(true);continue;}
   const root=parseBracket(data.bracket);expect(validateTree(root)).toEqual([]);expect(leaves(root).map(w=>w.toLowerCase())).toEqual(tokenize(data.sentence).map(w=>w.toLowerCase()));
   for(const path of scene.focus){let current=root;for(const index of path.split('.').filter(Boolean).map(Number)){expect(current.children?.[index]).toBeDefined();current=current.children![index];}}
  }
 });
});
