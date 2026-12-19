import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function fixture(path=':memory:'){
  const sql=new DatabaseSync(path);
  sql.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;');
  function migrate(){
    for(const [table,file] of [['workspace_state','0000_workspace_state'],['pl_links','0001_classroom']]){
      if(!sql.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table))
        sql.exec(readFileSync('drizzle/'+file+'.sql','utf8'));
    }
  }
  migrate();
  for(const [id,name] of [['teacher-a','Lina'],['teacher-b','Robin']]){
    const roster=[{id:'one',name,profile:'Private demo note',a:[0,0,0,0,0,0],topics:[]},
      {id:'two',name:'Sam',profile:'',a:[0,0,0,0,0,0],topics:[]}];
    sql.prepare('INSERT OR IGNORE INTO workspace_state VALUES(?,?,1)').run(id,JSON.stringify({'pathless-students-v1':JSON.stringify(roster)}));
  }
  const DB={prepare(query){
    const s=sql.prepare(query);
    return {bind(...args){return {
      async first(){return s.get(...args)||null},
      async all(){return {results:s.all(...args)}},
      async run(){return {meta:s.run(...args)}}
    }}};
  }};
  return {sql,env:{DB,LOCAL_REVIEW:true},migrate};
}
