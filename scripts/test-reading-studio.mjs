import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

// Test the same implementation used in the page. Only expose locals inside
// a sandbox. The DOM model below exercises handlers, not browser geometry.
const source=readFileSync('site-assets/reading-studio.js','utf8');
const inject=source.replace(/\}\)\(\);\s*$/, 'W.inspect={units,prompts,keys,grade,queue,unpack,commit,segment,lookup,saveWord,empty,report,makeId};})();');
assert.notEqual(inject,source);
const data=new Map(),events=[];
const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const api={PathlessStorage:store,PathlessRole:'student',PathlessStudents:{selected:()=>'teacher-demo',name:()=>'Example'},
  addEventListener(){},removeEventListener(){}};
const field={value:'',focus(){},scrollIntoView(){}};
let modal;
class Modal{
  events={};
  addEventListener(key,fn){this.events[key]=fn}
  setAttribute(){}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close()}
  contains(){return true}
  querySelector(){return field}
  replaceChildren(){}
  remove(){}
}
const document={createElement(){return new Modal()},body:{append(el){modal=el}},documentElement:{style:{}},
  addEventListener(){},removeEventListener(){},dispatchEvent(e){events.push(e.type)}};
class CustomEvent{constructor(type,details){this.type=type;this.detail=details.detail}}
const env={window:api,document,CustomEvent,Intl};
for(const file of ['dictionary-core','phrase-tools','skill-bank'])runInNewContext(readFileSync('site-assets/'+file+'.js','utf8'),env);
runInNewContext(inject,env);
const {units,prompts,grade,queue,unpack,commit,segment,lookup,saveWord,empty,report,makeId}=api.inspect;
const studio=api.PathlessReadingStudio;
assert.equal(prompts.size,18);
assert.equal(new Set(units.flatMap(u=>[u.main.title,u.next.title])).size,6);
assert.equal(new Set(units.flatMap(u=>[...u.main.text,...u.next.text])).size,36);
const state=empty();
for(const [id,{unit,part,story,skill,question:q}] of prompts){
  assert.equal(story.text.length,6);
  assert.equal(new Set(q.choices).size,3);
  assert.ok(q.hint&&q.why&&q.ask);
  assert.ok(story.text[q.line-1]);
  assert.ok(q.choices[q.right]);
  assert.ok(unit.main.questions[skill].ask!==unit.next.questions[skill].ask);
  for(const a of [0,1,2])for(const line of [1,2,3,4,5,6])for(const aid of [false,true]){
    const r=grade(id,a,line,aid);
    assert.equal(r.correct,a===q.right);
    assert.equal(r.evidence,line===q.line);
    assert.equal(r.independent,a===q.right&&line===q.line&&!aid);
  }
  assert.equal(grade(id,3,1),null);
  assert.equal(grade(id,0,7),null);
  assert.equal(grade(id,0,0),null);
  state.drafts[id]={answer:q.right,assisted:false};
  assert.ok(commit(state,id,q.line).independent);
  assert.equal(commit(state,id,q.line),null);
  assert.ok(['main','next'].includes(part));
}
assert.equal(report(state).completed,3);
assert.equal(report(state).independent,9);
assert.equal(report(state).transfer.independent,9);
assert.equal(report(unpack(JSON.stringify(state))).skills.inference.transfer.independent,3);
assert.equal(report(unpack('{broken')).attempted,0);
assert.equal(report(unpack('{"rows":{"street.main.word":{"independent":true}}}')).attempted,0);
const order=empty();
for(const key of ['word','reference','inference']){
  const id=makeId(units[0],'main',key),q=prompts.get(id).question;
  order.drafts[id]={answer:q.right,assisted:key==='inference'};
  commit(order,id,q.line);
}
assert.equal(report(order).helped,1);
assert.equal(report(order).independent,2);
assert.equal(queue(order,units[0],'next')[0],'street.next.inference');

function press(op,val=''){
  const target={dataset:{rs:op,v:String(val)},closest(){return this}};
  modal.events.click({target,stopPropagation(){}});
}
function has(text){assert.ok(modal.innerHTML.includes(text),text+' absent')}
studio.open();has('分级双篇练习');
press('unit',0);has('A Different Kind of Goal');
assert.ok(!modal.innerHTML.includes('data-rs="line"'));
press('hint');press('answer',1);press('change');press('answer',1);
assert.equal(studio.summary().attempted,0);
press('close');studio.open();has('继续 · A Different Kind of Goal');
press('resume');has('找出关键句');
press('line',3);press('line',3);
has('提示后双对');
assert.equal(studio.summary().attempted,1);
assert.equal(studio.summary().independent,0);
press('next');press('answer',2);press('line',2);has('证据待复习');
press('next');press('answer',2);press('line',6);has('判断待复习');
press('next');has('双步复盘');has('The Last Seat');
assert.equal(studio.summary().completed,1);
assert.equal(studio.summary().correct,2);
assert.equal(studio.summary().evidence,2);
press('transfer');
for(const [a,line] of [[0,3],[1,4],[2,6]]){
  press('answer',a);press('line',line);press('next');
}
assert.equal(studio.summary().transfer.independent,3);
assert.equal(studio.summary().independent,0);
const saved=JSON.stringify([...data]);
press('again');press('answer',0);press('line',3);press('next');
assert.equal(JSON.stringify([...data]),saved);
press('close');
studio.open('paste');
field.value='A private note with <script> and a spare ticket. Another sentence.';
press('segment');has('&lt;script&gt;');press('tag',0);has('已标 1 句');
press('word','spare');has('extra and available');
assert.equal(JSON.stringify([...data]),saved);
press('save','self');
assert.equal(JSON.parse(store.getItem('pathless-reading-bank-self')).spare.example,'');
assert.equal(JSON.stringify([...data]).includes('A private note'),false);
assert.equal(events.filter(x=>x==='pathless-word-saved').length,1);
press('save','self');
assert.equal(events.filter(x=>x==='pathless-word-saved').length,1);
press('close');studio.open('paste');assert.ok(!modal.innerHTML.includes('private note'));press('close');
assert.equal(segment('One. Two!\nThree?').length,3);
assert.throws(()=>segment('   '));
assert.throws(()=>segment('x'.repeat(12001)));
assert.equal(lookup('brought back')[0].word,'bring back');
assert.ok(lookup('consider').find(x=>x.meaning.includes('考虑')));
assert.equal(lookup('<a>').length,0);
const savedBeforeTeacher=JSON.stringify([...data]);
api.PathlessRole='teacher';
studio.open();has('教师试讲');press('unit',0);press('answer',1);press('line',3);press('close');
assert.equal(JSON.stringify([...data]),savedBeforeTeacher);
assert.equal(studio.summary().attempted,0);
store.setItem('pathless-reading-bank-teacher-demo','{"spare":{"level":7}}');
assert.equal(saveWord(store,'teacher-demo',lookup('spare')[0],'other'),false);
assert.equal(JSON.parse(store.getItem('pathless-reading-bank-teacher-demo')).spare.level,7);
assert.equal(saveWord(store,'teacher-demo',lookup('consider')[0],'x'.repeat(440)),true);
assert.equal(JSON.parse(store.getItem('pathless-reading-bank-teacher-demo')).consider.example.length,400);
assert.ok(!('consider' in JSON.parse(store.getItem('pathless-reading-bank-self'))));
store.setItem('pathless-reading-bank-broken','not json');
assert.throws(()=>saveWord(store,'broken',lookup('consider')[0]));
assert.equal(store.getItem('pathless-reading-bank-broken'),'not json');
console.log('Reading Studio passed: 6 texts, 18 prompt pairs / 648 scoring combinations, persistent hints and half-answers, separate transfer, preview isolation, private text handling and bank deduplication.');
