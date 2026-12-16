import nlp from 'compromise';
import type { TreeNode } from '../content/types';
import { ALL_EXAMPLE_TREES } from '../content/examples';
import { parseBracket, sentenceOf } from './tree';

type Token={word:string;low:string;tag:string};
export type Parsed={tree:TreeNode;subject:string;predicate:string;verb:string;object:string;complement:string;pattern:string;kind:'Declarative'|'Interrogative'|'Imperative'|'Exclamatory';clauses:number;curated:boolean};
const words=(s:string)=>new Set(s.split(' '));
const det=words('the a an this that these those my your his her its our their some any each every no many much both another either neither enough several all');
const pron=words('i me you he him she her it we us they them who whom what which myself yourself herself himself itself ourselves themselves mine yours his hers ours theirs');
const pre=words('in on at by from to with under over through for about of before after during beside near around inside outside above below behind between beyond across without into onto toward towards against until since up down along out off');
const coord=words('and or but nor yet so');
const sub=words('because when if although though while unless whereas since after before until once whenever wherever');
const modals=words('can cannot could may might will would shall should must');
const be=words('am is are was were be been being');
const have=words('have has had having');
const doForms=words('do does did done doing');
const wh=words('who whom whose what which where when why how');
const degree=words('very quite rather too so extremely incredibly fairly really remarkably especially');
const adv=words('often never always soon already today yesterday tomorrow here there now then well fast hard still again away upstairs downstairs together');
const link=words('am is are was were be been become becomes became seem seems seemed appear appears appeared feel feels felt look looks looked smell smells smelled taste tastes tasted sound sounds sounded remain remains remained grow grows grew turn turns turned');
const two=words('give gives gave given send sends sent tell tells told show shows showed shown offer offers offered hand hands handed lend lends lent teach teaches taught bring brings brought buy buys bought make makes made write writes wrote bake bakes baked pass passes passed promise promises promised');
const nominalComp=words('elect elects elected name names named call calls called consider considers considered');
const objComp=words('elect elects elected name names named call calls called find finds found consider considers considered paint paints painted make makes made keep keeps kept render renders rendered');
const loc=words('put puts placing place places placed set sets lay lays laid position positions positioned insert inserts inserted');
const emb=words('think thinks thought say says said know knows knew hope hopes hoped believe believes believed tell tells told expect expects expected decide decides decided understand understands understood');
const contentVerb=words('think thinks thought say says said know knows knew hope hopes hoped believe believes believed expect expects expected decide decides decided understand understands understood notice notices noticed assume assumes assumed realize realizes realized agree agrees agreed admit admits admitted remember remembers remembered hear hears heard feel feels felt report reports reported suggest suggests suggested learn learns learned mean means meant promise promises promised');
const interrogativeVerb=words('ask asks asked wonder wonders wondered know knows knew learn learns learned decide decides decided tell tells told discover discovers discovered remember remembers remembered');
const relMarkers=words('who whom whose which that');
const subjectPronouns=words('i you he she it we they');
const participles=words('been become begun broken brought built bought caught chosen come done drunk eaten fallen felt found flown forgotten given gone grown had heard held kept known laid left lost made met paid put read ridden risen run said seen sent set shown slept sold spoken stood sung swum taken taught told thought thrown understood worn won written');
const commonV=words('sing sings sang bark barks barked cry cries cried arrive arrives arrived smile smiles smiled sleep sleeps slept chase chases chased read reads praise praised kick kicked bite bit love loves fix fixes fixed play plays played cook cooked discover discovered write writes wrote eat eats ate watch watches watched paint painted give gives gave tell tells told send sends sent make makes made offer offers offered bake baked stay stays stayed finish finishes finished call called study studies studied swim swims swam leave leaves left like likes liked come comes came sit sits sat put walk walks walked fly flies flew meet meets met listen listens listened talk talks talked rely relies relied enter enters entered survive survived run runs ran end ends ended follow followed speak speaks spoke fall falls fell dance dances danced wash washes washed clean cleaned live lives lived rain rains rained see sees saw win won smile smiled build built teach taught pass passed work works worked visit visited land landed help helped close closed open opened bought bought named became stand stands stood start starts started wait waits waited find finds found need needs needed move moves moved broke break breaks listen looks looked thank receive receives received hit hits support supports supported explain explains explained learn learns learned hold holds held walk walked drink drinks drank enjoy enjoys enjoyed want wants wanted ask asks asked answer answers answered stop stops stopped travel travels traveled forget forgot remember remembers remembered clap claps clapped notice notices noticed photograph photographs photographed catch catches caught read take takes took taken borrow borrows borrowed wonder wonders wondered happen happens happened ring rings rang rung thank thanks thanked surprise surprises surprised plan plans planned arrive arrived arrived go goes went gone return returns returned repair repairs repaired choose chooses chose chosen hope hopes hoped decide decides decided say says said think thinks thought know knows knew wonder wonders wondered');
const adjective=words('old new young tall small large big best black white red green blue happy sad tired difficult beautiful delicious good poor honest warm hot cold short long open closed late early ready proud calm quiet near loud empty full narrow fast quick slow angry glad bright clever fine awake complete strong light dark rich true correct wrong clean safe hard important noisy rusty fresh silent heavy wet dry bored').values();
const adj=new Set(adjective);
const number=words('one two three four five six seven eight nine ten eleven twelve twenty hundred thousand');
const node=(label:string,...children:TreeNode[]):TreeNode=>({label,children});
const leaf=(t:Token,label=t.tag):TreeNode=>node(label,{label:t.word});
const re=/[A-Za-z]+(?:[’'-][A-Za-z]+)*|[0-9]+(?:[.,][0-9]+)*/g;
export const tokenize=(value:string)=>value.match(re)??[];
function tags(value:string, tokens:string[]):Token[]{const tagged=(nlp(value).terms().json() as {terms?:{normal?:string;tags?:string[]}[]}[]).flatMap(t=>t.terms??[]);let next=0;
 return tokens.map((word,i)=>{const low=word.toLowerCase().replace(/’/g,"'"), prev=tokens[i-1]?.toLowerCase(), following=tokens[i+1]?.toLowerCase(), t=tagged[next];const actual=t?.normal?.toLowerCase()===low?(next++,new Set(t.tags)):new Set<string>();
 let tag='N';
 if(low==='not'||low==='never')tag=low==='not'?'Neg':'Adv';
 else if(coord.has(low))tag='Conj';
 else if(number.has(low)||/^\d/.test(low))tag='Num';
 else if(modals.has(low))tag='Aux';
 else if(be.has(low)||have.has(low)||doForms.has(low))tag='V';
 else if(low==='her'&&following&&!pre.has(following)&&!coord.has(following)&&!adv.has(following)&&!commonV.has(following))tag='Det';
 else if(['which','what'].includes(low)&&following&&!commonV.has(following)&&!be.has(following)&&!have.has(following)&&!doForms.has(following)&&!modals.has(following)&&!pron.has(following)&&!det.has(following))tag='Det';
 else if(pron.has(low))tag='Pron';
 else if(wh.has(low))tag=low==='whose'?'Det':'Adv';
 else if(det.has(low))tag='Det';
 else if(pre.has(low))tag='P';
 else if(degree.has(low)||adv.has(low)&&!adj.has(low)||actual.has('Adverb')&&!actual.has('Adjective')||low.endsWith('ly')&&!['friendly','lovely','early','lonely'].includes(low))tag='Adv';
 else if(adj.has(low)&&(!commonV.has(low)||['open','closed'].includes(low)&&prev&&link.has(prev)&&(!following||sub.has(following)||coord.has(following)||pre.has(following))))tag=adv.has(low)&&prev&&commonV.has(prev)&&!link.has(prev)?'Adv':'Adj';
 else if(commonV.has(low)||link.has(low)||two.has(low)||loc.has(low)||actual.has('Verb')&&!actual.has('Noun')||actual.has('PastTense')||actual.has('Gerund'))tag='V';
 else if(actual.has('Adjective'))tag='Adj';
 if(prev&&det.has(prev)&&tag==='V'&&following&&(commonV.has(following)||be.has(following)))tag='N';
 return {word,low,tag};});
}
const normalized=(values:string[])=>values.join(' ').toLowerCase();
const curated=new Map(ALL_EXAMPLE_TREES.map(x=>[normalized(tokenize(x.sentence)),x.bracket]));
const pnode=(label:string,t:Token)=>node(label,leaf(t));
function mainIndex(list:Token[],start=0){
 for(let i=start;i<list.length;i++){
  const t=list[i], prev=list[i-1]; if(t.tag!=='V'&&t.tag!=='Aux')continue;
  if(i===0&&be.has(t.low)&&list[1]?.tag==='Det')return 0;
  if(i>0&&prev&&(prev.tag==='Det'||prev.tag==='Num')&&list.slice(i+1).some(v=>v.tag==='V'||v.tag==='Aux'))continue;
  return i;
 }return -1;
}
// Separate the lexical head from a short auxiliary chain. Stop before an overt subject.
function isHelping(list:Token[],i:number):boolean {
 const t=list[i]; if(t.tag==='Aux')return true;
 const follower=list.slice(i+1).find(w=>w.tag!=='Adv'&&w.tag!=='Neg');
 if(!follower||follower.tag!=='V')return false;
 if(be.has(t.low))return follower.low.endsWith('ing')||follower.low.endsWith('ed')||participles.has(follower.low);
 if(have.has(t.low))return follower.low.endsWith('ed')||participles.has(follower.low);
 return doForms.has(t.low)&&!follower.low.endsWith('ing')&&!follower.low.endsWith('ed');
}
function lexicalIndex(list:Token[],i:number){
 while(i>=0&&isHelping(list,i)){const next=mainIndex(list,i+1);if(next<0||list.slice(i+1,next).some(t=>!['Neg','Adv'].includes(t.tag)))break;i=next;}
 return i;
}
const startsSubject=(t:Token|undefined)=>!!t&&(t.tag==='Det'||t.tag==='N'||subjectPronouns.has(t.low));
const overtClause=(list:Token[])=>startsSubject(list[0])&&mainIndex(list)>0;
function relativeStart(list:Token[]){
 const head=list.findIndex(t=>t.tag==='N'||t.tag==='Pron');
 if(head<0)return -1;
 for(let i=head+1;i<list.length-1;i++){
  const t=list[i], previous=list[i-1];
  if(relMarkers.has(t.low)&&mainIndex(list,i+1)>=0&&(list[head].tag==='N'||['those','one','ones','someone','somebody','anyone','everyone','nobody'].includes(list[head].low)))return i;
  if(subjectPronouns.has(t.low)&&['N','Pron'].includes(previous.tag)&&mainIndex(list,i+1)>=0)return i;
  if(t.tag==='V'||t.tag==='Aux'||t.tag==='Conj')break;
 }
 return -1;
}
function embeddedMarker(v:Token,t:Token,rest:Token[]){
 if(!overtClause(rest))return false;
 if(t.low==='that')return emb.has(v.low)||contentVerb.has(v.low)||interrogativeVerb.has(v.low);
 return interrogativeVerb.has(v.low)&&(wh.has(t.low)||t.low==='if'||t.low==='whether');
}
function noun(list:Token[]):TreeNode{const out:TreeNode[]=[],rel=relativeStart(list);
 for(let i=0;i<list.length;i++){const t=list[i];
 if(i===rel){const marked=relMarkers.has(t.low),rest=list.slice(i+(marked?1:0));out.push(node('CP',...(marked?[leaf(t,'Comp')]:[]),simple(rest,false,true)));break;}
 if(t.tag==='P'&&i&&i<list.length-1){out.push(node('PP',leaf(t),noun(list.slice(i+1))));break;}
 if(t.tag==='Adv'&&list[i+1]?.tag==='Adj'){out.push(node('AdjP',leaf(t),leaf(list[++i])));continue;}
 out.push(t.tag==='Adj'?pnode('AdjP',t):leaf(t,t.tag==='V'||t.tag==='Aux'?'N':t.tag));
 }return node('NP',...out);
}
function verbPhrase(list:Token[]):TreeNode {const out:TreeNode[]=[];let v:Token|undefined;
 for(let i=0;i<list.length;i++){
 const t=list[i], next=list[i+1];
 if(!v&&(t.tag==='V'||t.tag==='Aux')){
  const helping=isHelping(list,i);
  out.push(leaf(t,helping?'Aux':'V'));if(!helping)v=t;continue;
 }
 if(t.tag==='Neg'){out.push(leaf(t));continue;}
 if(v&&embeddedMarker(v,t,list.slice(i+1))){out.push(node('CP',leaf(t,'Comp'),simple(list.slice(i+1),false)));break;}
 if(v&&sub.has(t.low)&&overtClause(list.slice(i+1))){out.push(node('PP',leaf(t,'P'),simple(list.slice(i+1),false)));break;}
 if(v&&contentVerb.has(v.low)&&overtClause(list.slice(i))&&relativeStart(list.slice(i))<0){out.push(node('CP',simple(list.slice(i),false)));break;}
 if(t.tag==='Adv'){
  if(next?.tag==='Adj'&&degree.has(t.low)){out.push(node('AdjP',leaf(t),leaf(next)));i++;continue;}
  if(next?.tag==='Adv'&&degree.has(t.low)){out.push(node('AdvP',leaf(t),leaf(next)));i++;continue;}
  out.push(pnode('AdvP',t));continue;
 }
 if((t.tag==='Adj'||v&&objComp.has(v.low)&&t.low==='open'&&i===list.length-1)&&!list.slice(i).some((x,j)=>x.tag==='N'&&(j===1||list.slice(i,i+j).every(y=>y.tag==='Adj')))){out.push(pnode('AdjP',{...t,tag:'Adj'}));continue;}
 if(t.tag==='P'){
  let end=i+1;while(end<list.length&&!sub.has(list[end].low)&&!(v&&embeddedMarker(v,list[end],list.slice(end+1)))&&!['P','Adv','V','Aux','Neg'].includes(list[end].tag))end++;
  if(end>i+1){out.push(node('PP',leaf(t),noun(list.slice(i+1,end))));i=end-1;}else out.push(pnode('AdvP',{...t,tag:'Adv'}));continue;
 }
 if(t.tag==='Conj'){out.push(leaf(t));if(next&&(next.tag==='V'||next.tag==='Aux')){out.push(verbPhrase(list.slice(i+1)));break;}continue;}
 if(t.tag==='V'&&v&&be.has(v.low)&&t.low.endsWith('ed')){out.push(leaf(t,'V'));continue;}
 const relative=relativeStart(list.slice(i));
 if(relative>0){const r=i+relative;const stop=list.findIndex((token,j)=>j>r&&sub.has(token.low)&&overtClause(list.slice(j+1)));const end=stop<0?list.length:stop;out.push(noun(list.slice(i,end)));i=end-1;continue;}
 let end=i+1;
 while(end<list.length&&!sub.has(list[end].low)&&!(v&&embeddedMarker(v,list[end],list.slice(end+1)))&&!['P','Adv','V','Aux','Neg'].includes(list[end].tag)&&!(end>i&&list[end].tag==='Adj'&&end===list.length-1&&v&&objComp.has(v.low)) && !(list[end].tag==='Det'&&v&&two.has(v.low)) && !(list[end].tag==='Conj'&&(list[end+1]?.tag==='V'||list[end+1]?.tag==='Aux'))) {
  if(t.tag==='Pron'&&v&&two.has(v.low))break;
  if(v&&nominalComp.has(v.low)&&end===i+1&&/^[A-Z]/.test(t.word)&&list[end]?.tag==='N')break;end++;
 }
 out.push(noun(list.slice(i,end)));i=end-1;
 }return node('VP',...out);
}
function simple(list:Token[],question:boolean,relative=false):TreeNode{
 if(!list.length)return node('S');
 if(list.length>4){const k=list.findIndex((t,i)=>t.tag==='Conj'&&i>1&&mainIndex(list.slice(0,i))>=0&&mainIndex(list,i+1)>i+1);if(k>=0)return node('S',simple(list.slice(0,k),false),leaf(list[k]),simple(list.slice(k+1),false));}
 const firstVerb=mainIndex(list);
 let prefix:TreeNode[]=[];
 if(question&&wh.has(list[0].low)&&firstVerb>0){
  const candidate=list[firstVerb],next=list[firstVerb+1];
  // A wh phrase is fronted only when an overt subject follows the finite operator.
  // In "Who is reading?" the wh word itself is the subject.
  if((candidate.tag==='Aux'||be.has(candidate.low)||have.has(candidate.low)||doForms.has(candidate.low))&&startsSubject(next)){
   const front=list.slice(0,firstVerb);
   prefix=[list[0].low==='how'&&front[1]?.tag==='Adj'?node('AdjP',...front.map(t=>leaf(t))):['why','how','where','when'].includes(list[0].low)?node('AdvP',...front.map(t=>leaf(t))):noun(front)];
   list=list.slice(firstVerb);
  }
 }
 if(question&&list.length>1&&(list[0].tag==='Aux'||be.has(list[0].low)||have.has(list[0].low)||doForms.has(list[0].low))&&startsSubject(list[1])){
  const aux=list[0],vi=mainIndex(list,1);let end=vi>1?vi:list.length;
  if(vi<0){const adjOrPP=list.findIndex((t,i)=>i>1&&(t.tag==='P'||t.tag==='Adj'&&i===list.length-1));if(adjOrPP>1)end=adjOrPP;}
  if(end>1){const rest=list.slice(end);return node('S',...prefix,leaf(aux,'Aux'),noun(list.slice(1,end)),...(rest.length?[rest[0].tag==='Adj'?node('AdjP',...rest.map(t=>leaf(t))):verbPhrase(rest)]:[]));}
 }
 let vi=mainIndex(list);
 const relativeAt=vi>0?relativeStart(list):-1;
 if(relativeAt>0&&relativeAt<vi){const relativeHead=lexicalIndex(list,vi),matrixHead=mainIndex(list,relativeHead+1);if(matrixHead>relativeHead)vi=matrixHead;}
 if(vi>0){let end=vi;while(end>1&&list[end-1].tag==='Adv')end--;return node('S',...prefix,noun(list.slice(0,end)),verbPhrase(list.slice(end)));}
 if(vi===0||relative)return node('S',...prefix,verbPhrase(list));
 if(list.length===1&&list[0].low.endsWith('ed'))return node('S',verbPhrase([{...list[0],tag:'V'}]));
 return node('S',...prefix,noun(list));
}
const clauses=(tree:TreeNode):number=>{
 const children=tree.children??[];const internal=children.reduce((s,c)=>s+clauses(c),0);
 return tree.label==='S' && !children.some(c=>c.label==='S') ? internal+1 : internal;
};
function leading(tree:TreeNode):TreeNode {return tree.children?.find(c=>c.label==='S'&&c.children?.some(n=>n.label==='VP'))??tree;}
function analyze(tree:TreeNode,kind:Parsed['kind'],curated:boolean):Parsed{
 const base=leading(tree), nodes=base.children??[], subject=nodes.find((x,i)=>x.label==='NP'&&(nodes[i+1]?.label==='VP'||nodes[i-1]?.label==='Aux'||kind==='Declarative'||kind==='Exclamatory'));
 const vp=nodes.find(n=>n.label==='VP'), children=vp?.children??[];const pred=vp?sentenceOf(vp):nodes.find(n=>n.label==='AdjP')?sentenceOf(nodes.find(n=>n.label==='AdjP')!):'';
 const verb=children.find(n=>n.label==='V')??nodes.find(n=>n.label==='Aux');const verbWord=verb?sentenceOf(verb).toLowerCase():'';
 const nps=children.filter(n=>n.label==='NP'), frontedObject=kind==='Interrogative'&&nodes[0]?.label==='NP'&&nodes[0]!==subject&&nodes[1]?.label==='Aux'&&nps.length===0?nodes[0]:undefined, adjs=children.filter(n=>n.label==='AdjP'), pps=children.filter(n=>n.label==='PP'), cp=children.find(n=>n.label==='CP'), secondary=nodes.find(n=>n.label==='AdjP');
 const linking=link.has(verbWord), frontedPlace=linking&&kind==='Interrogative'&&nodes[0]?.label==='AdvP'&&sentenceOf(nodes[0]).toLowerCase()==='where'?nodes[0]:undefined, place=pps[0]??frontedPlace, requiredPlace=linking&&!!place, adjComplement=adjs[0]??secondary??(nominalComp.has(verbWord)&&nps.length===2?nps[1]:undefined), predEnd=requiredPlace?place:adjComplement??(linking?nps[0]??frontedObject:undefined), locative=loc.has(verbWord)&&pps.length>0;
 const pattern=!verb?'Unclear':locative&&nps.length?'SVOA':requiredPlace?'SVA':linking&&predEnd?'SVC':objComp.has(verbWord)&&adjComplement&&nps.length?'SVOC':nps.length>1||cp&&nps.length===1&&two.has(verbWord)?'SVOO':nps.length||cp||frontedObject?'SVO':'SV';
 return {tree,subject:subject?sentenceOf(subject):kind==='Imperative'?'(you)':'Not identified',predicate:pred||'Not identified',verb:verb?sentenceOf(verb):'Not identified',object:linking?'':[...nps.filter(n=>n!==predEnd),...(cp?[cp]:[]),...(frontedObject?[frontedObject]:[])].map(sentenceOf).join(' · '),complement:predEnd?sentenceOf(predEnd):locative?sentenceOf(pps[0]):'',pattern,kind,clauses:clauses(tree),curated};
}
export function parseSentence(input:string):Parsed{
 const sample=input.trim();if(!sample)throw new Error('Enter a sentence first.');
 const list=tokenize(sample);if(!list.some(w=>/[A-Za-z]/.test(w)))throw new Error('Enter an English sentence with words.');
 if(list.length>55||sample.length>500)throw new Error('Try one sentence with at most 55 words and 500 characters.');
 const t=tags(sample,list), first=t[0];
 const example=curated.get(normalized(list)), curatedTree=example?parseBracket(example):undefined;
 const comma=sample.indexOf(',');let before=comma>=0?tokenize(sample.slice(0,comma)).length:0;
 if(!before&&sub.has(first.low)&&!sample.endsWith('?')){
  const subordinateVerb=lexicalIndex(t,mainIndex(t,1));
  if(subordinateVerb>1)before=t.findIndex((token,i)=>i>subordinateVerb&&startsSubject(token)&&token.tag!=='N'&&overtClause(t.slice(i))&&t[i-1]?.tag!=='P');
 }
 const frontedSubordinate=(before>1&&before<t.length&&sub.has(first.low)&&overtClause(t.slice(1,before))&&overtClause(t.slice(before)))||Boolean(curatedTree?.children?.[0]?.label==='PP'&&curatedTree.children.some(n=>n.label==='S'));
 const firstVerb=mainIndex(t), operator=t[firstVerb];
 const inverted=operator&&(operator.tag==='Aux'||be.has(operator.low)||have.has(operator.low)||doForms.has(operator.low))&&startsSubject(t[firstVerb+1]);
 const question=sample.endsWith('?')||!frontedSubordinate&&!sample.endsWith('!')&&(inverted&&(firstVerb===0||wh.has(first.low))||wh.has(first.low)&&!sub.has(first.low)&&firstVerb===1);
 const command=!question&&((first.tag==='V'&&list.length>1&&!be.has(first.low)&&!/-ed$|s$/i.test(first.word))||((first.low==='do'||first.low==="don't")&&t[1]?.low==='not'));
 const isCommand=command||((first.low==='do'&&t[1]?.tag==='Neg'||first.low==="don't")&&sample[sample.length-1]!=='?');
 const kind=isCommand?'Imperative':question?'Interrogative':sample.endsWith('!')?'Exclamatory':'Declarative';
 if(curatedTree){let index=0;const originalCase=(tree:TreeNode):TreeNode=>tree.children?{...tree,children:tree.children.map(originalCase)}:{label:list[index++]??tree.label};return analyze(originalCase(curatedTree),kind,true);}
 if(frontedSubordinate&&before>1&&before<t.length&&sub.has(first.low))return analyze(node('S',node('PP',leaf(first,'P'),simple(t.slice(1,before),false)),simple(t.slice(before),false)),kind,false);
 const tree=simple(t,question&&!isCommand);return analyze(tree,kind,false);
}
