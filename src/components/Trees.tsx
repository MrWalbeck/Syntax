import { memo, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { TreeNode } from '../content/types';
import { labelNames } from '../content/questions';
import { layoutTree, sentenceOf } from '../lib/tree';

type Pt={x:number;y:number};
export const Tree = memo(function Tree({root,id='syntax-tree',interactive=false,invalid}:{root:TreeNode;id?:string;interactive?:boolean;invalid?:TreeNode}){
 const [closed,setClosed]=useState<string[]>([]), [selected,setSelected]=useState<{key:string;node:TreeNode}|null>(null), [view,setView]=useState({x:0,y:0,z:1});
 const pointers=useRef(new Map<number,Pt>()), dragged=useRef(false);
 const layout=useMemo(()=>layoutTree(root,58,53,14,21),[root]);
 const map=useMemo(()=>new Map(layout.nodes.map(n=>[n.id,n])),[layout]);
 const visible=layout.nodes.filter(n=>{let p=n.parent;while(p){if(closed.includes(p))return false;p=map.get(p)?.parent;}return true;});
 const size=(e:PointerEvent<SVGSVGElement>)=>({x:e.clientX,y:e.clientY});
 const delta=(e:PointerEvent<SVGSVGElement>)=>{const next=size(e), prev=pointers.current.get(e.pointerId);if(!prev)return;const other=[...pointers.current].find(([id])=>id!==e.pointerId)?.[1];
 if(other){const before=Math.hypot(prev.x-other.x,prev.y-other.y)||1, after=Math.hypot(next.x-other.x,next.y-other.y)||1;dragged.current=true;setView(v=>({...v,z:Math.min(4,Math.max(.45,v.z*after/before))}));}else if(dragged.current||Math.hypot(next.x-prev.x,next.y-prev.y)>3){dragged.current=true;const unit=layout.width/e.currentTarget.clientWidth;setView(v=>({...v,x:v.x+(next.x-prev.x)*unit,y:v.y+(next.y-prev.y)*unit}));}pointers.current.set(e.pointerId,next);};
 const release=(e:PointerEvent<SVGSVGElement>)=>pointers.current.delete(e.pointerId);
 return <div className="tree-wrap"><svg id={id} className={`syntax-tree ${interactive?'touch-tree':''}`} viewBox={`0 0 ${layout.width} ${layout.height}`} xmlns="http://www.w3.org/2000/svg" aria-label={`Syntax tree for ${sentenceOf(root)}`} role={interactive?'group':'img'} onDoubleClick={()=>setView({x:0,y:0,z:1})} onPointerDown={interactive?e=>{if(!pointers.current.size)dragged.current=false;pointers.current.set(e.pointerId,size(e));}:undefined} onPointerMove={interactive?delta:undefined} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}>
 <rect width="100%" height="100%" fill="var(--surface)"/>
 <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
 {visible.filter(v=>v.parent).map(v=>{const p=map.get(v.parent!)!;return <line key={v.id} x1={p.x} x2={v.x} y1={p.y+9} y2={v.y-11} stroke="var(--text-muted)" strokeWidth="1.25"/>;})}
 {visible.map(({id:key,x,y,node})=>{const leaf=node.children?.[0]&&!node.children[0].children?node.children[0].label:null; const click=()=>{if(!dragged.current)setSelected({key,node});};return <g key={key} transform={`translate(${x} ${y})`} {...(interactive?{role:'button',tabIndex:0,'aria-label':`${labelNames[node.label]??node.label}: ${sentenceOf(node)}`,onClick:click,onKeyDown:(e:React.KeyboardEvent)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelected({key,node});}}}:{})}>
 <circle cx="0" cy="0" r="13" fill={selected?.key===key?'var(--accent-soft)':'var(--surface)'} stroke={node===invalid?'var(--danger)':'var(--accent)'} strokeWidth={node===invalid?2.7:1} strokeOpacity={node===invalid||node.label==='S'||selected?.key===key?1:.65}/><text y="3.5" textAnchor="middle" fill={node.label==='S'?'var(--accent)':'var(--text)'} fontFamily="sans-serif" fontSize="10.5" fontWeight="650">{node.label}{closed.includes(key)?' +':''}</text>{leaf&&<text y="31" textAnchor="middle" fill="var(--text)" fontFamily="sans-serif" fontSize={leaf.length>9?9:11}>{leaf}</text>}</g>;})}
 </g></svg>{interactive&&selected&&<div className="tree-selection row-between"><span><b>{labelNames[selected.node.label]??selected.node.label}</b><br/><span className="caption">{sentenceOf(selected.node)}</span></span>{selected.node.children?.some(n=>n.children)&&<button className="chip" onClick={()=>setClosed(old=>old.includes(selected.key)?old.filter(k=>k!==selected.key):[...old,selected.key])}>{closed.includes(selected.key)?'Expand':'Collapse'}</button>}</div>}</div>;
});
