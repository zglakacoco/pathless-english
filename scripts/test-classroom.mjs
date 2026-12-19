import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fixture} from './classroom-db.mjs';
import worker from '../dist/server/index.js';
const {sql,env,migrate}=fixture();
const origin='http://localhost';
const realTime=Date.now;
let now=realTime();
Date.now=()=>now;
const t='teacher-a',other='teacher-b',s='student-a',peer='student-b';
const original=sql.prepare('SELECT * FROM workspace_state ORDER BY user_id').all();
const id=()=>crypto.randomUUID();
async function request(account,b,expected=200,headers={}){
  const role=account?.startsWith('teacher')?'teacher':'student';
  const res=await worker.fetch(new Request(origin+'/api/classroom?role='+role,{method:'POST',headers:{
    ...(account?{'oai-authenticated-user-id':account}:{}),Origin:origin,...headers},
    body:JSON.stringify({account,requestId:id(),...b})}),env);
  const data=await res.json();
  assert.equal(res.status,expected,JSON.stringify(data).slice(0,185)+' '+b.op);
  return data;
}
const list=account=>request(account,{op:'list'});
const task=async(who,tid)=>(await list(who)).tasks.find(a=>a.id===tid);
const core=runInNewContext(readFileSync('site-assets/classroom-core.js','utf8')+'\nPLCore');
const parsed=core.csv('id,word,pos,meaning,example,phrase,status\r\n1,charge,v,ask for payment,"A, B and C",charge a fee,ok\r\n4,pr?gress,n,move forward,,,');
assert.equal(parsed[0].example,'A, B and C');
assert.equal(parsed[1].line,3);
assert.ok(core.issues(parsed[1],parsed).length>=3);
assert.equal(core.csv('word\tmeaning\texample\tphrase\nmaintain\tkeep\tI maintain.\tmaintain a pace')[0].word,'maintain');
assert.throws(()=>core.csv('bad,"quote'));
console.log('PASS 01 · CSV, quoted fields, line numbers, ambiguity and missing data');
const invite={op:'invite',label:'Teacher K',profile:'one'};
await request('',{op:'list'},401);
await request(t,{op:'list',account:other},412);
await request(t,{op:'list'},403,{Origin:'https://invalid.example'});
await request(t,{...invite,profile:'absent'},410);
await request(s,invite,400);
const exp=await request(t,invite);
now+=31*60*1000;
await request(s,{op:'inspect',token:exp.token},410);
const {token,link}=await request(t,invite);
await request(t,invite,409);
await request(peer,{op:'accept',link,token},400);
const seen=await request(s,{op:'inspect',token});
assert.deepEqual(Object.keys(seen).sort(),['expires','label','link']);
assert.equal(seen.link,link);
const accept={op:'accept',link,token,confirm:true};
await request(s,accept);
await request(peer,accept,410);
assert.equal((await list(s)).links.length,1);
assert.equal((await list(other)).links.length,0);
assert.equal(sql.prepare('SELECT token_hash FROM pl_links WHERE id=?').get(link).token_hash,null);
console.log('PASS 02 · origin, identities, invite expiry, confirmation, replay and isolation');
const bank=(await list(t)).bank;
const rows=bank.slice(0,3).map((r,i)=>({...r,line:i+1,confirmed:true}));
for(const r of bank)assert.equal(core.issues(r,bank).join(','),'',r.word);
const assign={op:'assign',link,title:'期末课堂',rows,requestId:id()};
await request(t,{...assign,rows:[...rows,{...parsed[1],confirmed:true}]},400);
await request(t,{...assign,rows:[bank[0]]},400);
await request(other,assign,404);
const bad=structuredClone(rows);
const ambiguous={...bad[2].questions.first,text:'Please ___ attention to your teacher.',options:['make','pay','give'],key:'pay'};
bad[2].questions.first=ambiguous;
await request(t,{...assign,rows:bad},400);
const {id:tid}=await request(t,assign);
assert.equal((await request(t,assign)).id,tid);
assert.equal((await list(peer)).tasks.length,0);
assert.equal((await list(other)).tasks.length,0);
assert.equal((await list(s)).tasks.length,1);
const first=await task(s,tid);
assert.equal(first.next.kind,'context');
assert.deepEqual(first.next.options,(await task(s,tid)).next.options);
assert.deepEqual(first.next.options.slice().sort(),rows[0].questions.first.options.slice().sort());
assert(!first.next.key&&!first.next.why&&!first.rows&&!first.next.hint);
assert(!JSON.stringify(await list(s)).includes('Private demo note'));
console.log('PASS 03 · confirmed-only, unique answer check, snapshot, redaction and assigned users');
async function submit(tid,given,opts={}){
  const x=await task(s,tid);
  const a={op:'answer',task:tid,requestId:id(),revision:x.revision,item:x.next.item,stage:x.phase,given,...opts};
  await request(s,a);
  return a;
}
const wrong=await submit(tid,'Fill a battery with electricity',{ok:true});
await request(s,wrong);
await request(s,{...wrong,requestId:id()},409);
await request(peer,wrong,404);
await request(t,wrong,403);
assert.equal((await task(s,tid)).history.length,1);
assert.equal((await task(s,tid)).history[0].ok,false);
assert.equal((await task(s,tid)).next.kind,'fill');
await submit(tid,' MAINTAIN ');
await submit(tid,'to');
let x=await task(s,tid);
assert.deepEqual([x.stats.first.right,x.stats.first.total,x.phase,x.stats.retry.total],[2,3,'retry',1]);
assert.match(x.next.text,/hotel/);
await submit(tid,'charge');
x=await task(t,tid);
assert.equal(x.stats.retry.right,1);
assert.equal(x.phase,'waiting');
assert.equal(x.history.length,4);
assert.equal(x.remaining,0);
assert.equal(x.due,now+86400000);
console.log('PASS 04 · first 2/3, correct retry 1/1, re-read, retries, CAS conflict, server-side grading');
now+=86400001;
x=await task(s,tid);
assert.equal(x.phase,'later');
assert.match(x.next.text,/repair shop/);
await request(s,{op:'hint',task:tid,revision:x.revision,stage:x.phase,item:x.next.item},400);
for(const v of ['Require someone to pay','maintain','to'])await submit(tid,v);
assert.equal((await task(t,tid)).stats.later.independent,3);
assert.equal((await task(s,tid)).phase,'end');
console.log('PASS 05 · virtual next day, no hints, new contexts, teacher report 3/3');
const legacy=JSON.parse(sql.prepare('SELECT snapshot FROM pl_tasks WHERE id=?').get(tid).snapshot);
legacy.rows=[legacy.rows[2]];
legacy.rows[0].questions.first=ambiguous;
sql.prepare('INSERT INTO pl_tasks(id,link_id,created,snapshot,request_id) VALUES(?,?,?,?,?)').run('old',link,now,JSON.stringify(legacy),id());
const attempt=await submit('old','give');
await request(s,{op:'flag',task:'old',revision:1,target:attempt.requestId,reason:'两项均可'});
const fix={op:'replace',task:'old',revision:2,target:attempt.requestId,confirm:true,replacement:rows[2].questions.first};
await request(other,fix,404);
await request(t,fix);
x=await task(s,'old');
assert.equal(x.voidCount,1);assert.equal(x.stats.first.count,0);assert.equal(x.remaining,0);
assert.equal(x.flags.length,0);
await submit('old','to');
x=await task(t,'old');
assert.deepEqual([x.history.length,x.stats.first.right,x.stats.first.total,x.stats.retry.total],[2,1,1,0]);
console.log('PASS 06 · historical pay/give, dispute, void, replacement 1/1 and audit');
const manual={...bank[4],questions:{first:bank[4].questions.first},confirmed:true};
const more=(await request(t,{...assign,requestId:id(),rows:[manual]})).id;
x=await task(s,more);
await request(s,{op:'hint',task:more,revision:0,item:x.next.item,stage:'first'});
assert.ok((await task(s,more)).next.hint);
await submit(more,manual.questions.first.key);
x=await task(t,more);
assert.equal(x.stats.first.independent,0);
assert.equal(x.stats.first.help,1);
assert.equal(x.missingLater,1);
console.log('PASS 07 · skill bank, persisted hint, separate assisted counts, missing variants');
const otherLink=await request(other,invite);
await request(peer,{op:'accept',confirm:true,...otherLink});
await request(peer,{op:'revoke',link},404);
await request(t,{op:'revoke',link});
await request(s,wrong,404);
assert.equal((await list(s)).tasks.length,0);
assert.equal((await list(t)).tasks.length,0);
await request(peer,{op:'revoke',link:otherLink.link});
assert.equal((await list(other)).links.length,0);
assert.equal(sql.prepare('SELECT count(*) c FROM pl_events WHERE task_id=?').get(tid).c,7);
assert.deepEqual(sql.prepare('SELECT * FROM workspace_state ORDER BY user_id').all(),original);
sql.exec(readFileSync('scripts/rollback-classroom.sql','utf8'));
assert.deepEqual(sql.prepare('SELECT * FROM workspace_state ORDER BY user_id').all(),original);
migrate();assert.equal((await list(t)).links.length,0);

console.log('PASS 08 · two teachers and learners, bilateral revoke, old data unchanged, rollback and reapply');

// Use real learner session creation and switching with the existing worker.
// Only the upstream identity is synthetic.
const jar=new Map();
const cookie=()=>[...jar].map(([k,v])=>k+'='+v).join('; ');
const current=()=>jar.get('__Host-pl-active')||'';
async function accountAction(action,fields){
  const result=await worker.fetch(new Request(origin+'/api/learner',{method:'POST',
    headers:{Origin:origin,Cookie:cookie()},body:JSON.stringify({action,current:current(),
      email:'classroom@example.org',remember:true,...fields})}),env);
  assert.equal(result.status,200);
  for(const h of result.headers.getSetCookie()){
    const [k,v]=h.split(';')[0].split('=');
    if(v)jar.set(k,v);else jar.delete(k);
  }
}
await accountAction('create',{secret:'a'.repeat(40)});
const one=current();
const activeCall=(uid,opts,code=200)=>request(s,{account:'learner:'+uid,...opts},code,{Cookie:cookie()});
const fresh=await request(t,invite);
await activeCall(one,{...fresh,op:'accept',confirm:true});
const myTask=await request(t,{...assign,link:fresh.link,requestId:id()});
assert.equal((await activeCall(one,{op:'list'})).tasks[0].id,myTask.id);
await accountAction('create',{secret:'b'.repeat(40)});
const two=current();
assert.notEqual(one,two);
await activeCall(one,{op:'list'},412);
await activeCall(one,{op:'answer',task:myTask.id},412);
assert.equal((await activeCall(two,{op:'list'})).tasks.length,0);
await activeCall(two,{op:'answer',task:myTask.id},404);
await accountAction('select',{uid:one});
assert.equal((await activeCall(one,{op:'list'})).tasks[0].id,myTask.id);
now+=31*86400000;
await activeCall(one,{op:'list'},401);
console.log('PASS 09 · existing login cookies, stale page after account change, denied write, switch back, expiry');


// Stress a whole assignment, not just the example. Every choice is graded
// in the worker and all records are read back from the database.
const allLink=await request(other,invite);
await request(s,{op:'accept',...allLink,confirm:true});
assert.equal(bank.length,18);
const allRows=bank.map((r,i)=>({...r,line:i+1,confirmed:true}));
const allId=(await request(other,{...assign,link:allLink.link,rows:allRows,requestId:id()})).id;
const teacherCopy=await task(other,allId);
assert.equal(new Set(teacherCopy.rows.map(r=>r.sense)).size,18);
const prompts=new Set();
for(const stage of ['first','retry','later']){
  if(stage==='later')now+=86400001;
  for(const r of teacherCopy.rows){
    const state=await task(s,allId);
    const q=r.questions[stage];
    assert.equal(state.phase,stage);assert.equal(state.next.item,r.item);
    assert.equal(state.next.text,q.text);assert.equal(state.next.key,undefined);
    prompts.add(q.text);
    const given=stage==='first'?(q.options.find(t=>t!==q.key)||'wrong'):q.key;
    await submit(allId,given);
  }
}
const full=await task(other,allId);
assert.equal(prompts.size,54);
assert.equal(full.history.length,54);
assert.equal(full.history.filter(a=>a.void).length,0);
assert.equal(full.stats.first.right,0);
assert.equal(full.stats.retry.right,18);
assert.equal(full.stats.later.independent,18);
assert.equal(full.phase,'end');
assert.equal(full.remaining,0);
console.log('PASS 10 · all 54 unique prompts, 18 deliberate misses, 18 immediate and 18 delayed corrections');
sql.close();Date.now=realTime;
