// Local-only, fictitious identities. Do not expose this fixture server to the network.
import http from 'node:http';
import {execFile} from 'node:child_process';
import {mkdirSync,readFileSync} from 'node:fs';
import worker from '../dist/server/index.js';
import {fixture} from './classroom-db.mjs';
const cliPort=process.argv.indexOf('--port');
const port=Number(cliPort>=0?process.argv[cliPort+1]:process.env.PORT||4173);
const base='http://127.0.0.1:'+port;
mkdirSync('.private-demo',{recursive:true,mode:0o700});
const {env,sql}=fixture(process.env.TEMP_DEMO ? ':memory:':'.private-demo/review.sqlite');
const real=Date.now;
let delta=0;
Date.now=()=>real()+delta;
async function seed(account,body){
  const role=account.startsWith('teacher')?'teacher':'student';
  const res=await worker.fetch(new Request(base+'/api/classroom?role='+role,{method:'POST',headers:{Origin:base,
    'oai-authenticated-user-id':account},body:JSON.stringify({...body,account})}),env);
  if(!res.ok)throw Error(await res.text());
  return res.json();
}
if(!sql.prepare('SELECT 1 FROM pl_links LIMIT 1').get()){
  const invite=await seed('teacher-a',{op:'invite',label:'Ms. Lin',profile:'one'});
  await seed('student-a',{...invite,op:'accept',confirm:true});
  const rows=(await seed('teacher-a',{op:'list'})).bank.slice(0,3).map((r,i)=>({...r,confirmed:true,line:i+1}));
  await seed('teacher-a',{op:'assign',title:'期末复习 · 语境与搭配',link:invite.link,requestId:'starter',rows});
}
const server=http.createServer(async(req,res)=>{
  try{
    if(req.headers.host!=='127.0.0.1:'+port&&req.headers.host!=='localhost:'+port){res.writeHead(403).end();return}
    const origin='http://'+req.headers.host,url=new URL(req.url,origin);
    if(url.origin!==origin){res.writeHead(403).end();return}
    if(url.pathname==='/checks'&&process.env.TEMP_DEMO==='1'){
      res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});
      res.end(readFileSync('scripts/check-classroom.html'));return;
    }
    if(url.pathname==='/demo'){
      res.writeHead(302,{Location:'/classroom?role=teacher'}).end();return;
    }
    if(url.pathname==='/__demo'&&req.method==='POST'&&req.headers.origin===origin){
      if(url.searchParams.has('day'))delta+=86401000;
      if(url.searchParams.has('reset'))delta=0;
      if(url.searchParams.has('pair'))res.setHeader('Set-Cookie','demo_pair='+(url.searchParams.get('pair')==='b'?'b':'a')+'; SameSite=Strict; Path=/; HttpOnly');
      res.writeHead(204).end();return;
    }
    if(url.pathname==='/api/dictionary'){res.writeHead(503,{'Content-Type':'application/json'}).end('{"error":"local_only"}');return}
    const pair=/\bdemo_pair=b\b/.test(req.headers.cookie||'')?'b':'a';
    const account=(url.searchParams.get('role')==='teacher'?'teacher-':'student-')+pair;
    const headers=new Headers({'oai-authenticated-user-id':account});
    for(const h of ['origin','content-type','cookie','range'])if(req.headers[h])headers.set(h,req.headers[h]);
    const parts=[];let n=0;
    for await(const buf of req){n+=buf.length;if(n>1000000){res.writeHead(413).end();return}parts.push(buf)}
    const result=await worker.fetch(new Request(url,{method:req.method,headers,body:n?Buffer.concat(parts):undefined}),env);
    const h=Object.fromEntries(result.headers.entries());
    if(h['set-cookie'])h['set-cookie']=result.headers.getSetCookie();
    h['content-security-policy']="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'";
    res.writeHead(result.status,h);res.end(Buffer.from(await result.arrayBuffer()));
  }catch(error){console.error(error);res.writeHead(500).end('Local error')}
});
server.on('error',err=>{
  if(err.code!=='EADDRINUSE')throw err;
  console.error('本机端口已占用。可切换端口重试，例如 PORT=4180 bash Start-Pathless.command');
  process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>{
  console.log('Pathless · '+base+'/demo');
  if(process.env.OPEN_DEMO==='1'&&process.platform==='darwin'){
    execFile('open',[base+'/demo'],err=>{if(err)console.log('请在浏览器中打开上面的本机地址。')});
  }
});
