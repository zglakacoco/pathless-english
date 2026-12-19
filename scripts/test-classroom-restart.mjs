import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,cpSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createServer} from 'node:net';
const probe=createServer();
probe.listen(0,'127.0.0.1');await once(probe,'listening');
const port=String(probe.address().port);
const base='http://127.0.0.1:'+port;
await new Promise(r=>probe.close(r));
const sandbox=mkdtempSync(join(tmpdir(),'pathless-classroom-'));
process.on('exit',()=>rmSync(sandbox,{recursive:true,force:true}));
cpSync('drizzle',join(sandbox,'drizzle'),{recursive:true});
async function post(b){
  const res=await fetch(base+'/api/classroom?role=student',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({account:'student-a',...b})});
  assert.equal(res.status,200);return res.json();
}
let saved;
for(const step of [0,1]){
  const server=spawn(process.execPath,[resolve('scripts/classroom-demo.mjs')],{cwd:sandbox,env:{...process.env,PORT:port,TEMP_DEMO:'',OPEN_DEMO:''},stdio:'inherit'});
  try{
    let online=false;
    for(let i=0;i<100;i++){
      if(server.exitCode!==null)throw Error('early stop');
      try{
        const r=await fetch(base+'/demo');
        if(r.status===200&&(await r.text()).includes('CLASS_BOOT')){online=true;break}
      }catch{}
      await pause(100);
    }
    assert.ok(online);
    const d=await post({op:'list'});assert.equal(d.tasks.length,1);
    const a=d.tasks[0];
    if(step===0){
      const b={op:'answer',requestId:randomUUID(),task:a.id,revision:a.revision,item:a.next.item,stage:a.phase,given:'Fill a battery with electricity'};
      await post(b);await post(b);
      saved=(await post({op:'list'})).tasks[0];assert.equal(saved.history.length,1);
    }else{
      assert.deepEqual(a,saved);assert.equal(a.next.kind,'fill');assert.match(a.next.text,/marathon/);assert.equal(a.history[0].ok,false);
      console.log('PASS · startup, local HTTP, replay once, SQLite restart preserved wrong answer and question two');
    }
  }finally{
    if(server.exitCode===null){const ended=once(server,'exit');server.kill();await ended}
  }
}
