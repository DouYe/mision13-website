// Test shim only. Same parameterized SQL and constraints as the isolated D1.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function disposableDB(){
  const sql=new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('./preview-measure.sql',import.meta.url),'utf8'));
  const methods=(q,args=[])=>({
    bind:(...values)=>methods(q,values),
    all:()=>({success:true,results:sql.prepare(q).all(...args)}),
    first:()=>sql.prepare(q).get(...args)??null,
    run:()=>({success:true,meta:sql.prepare(q).run(...args)})
  });
  return {
    prepare:methods,
    batch(stmts){
      sql.exec('BEGIN');
      try{const result=stmts.map(s=>s.run());sql.exec('COMMIT');return result}
      catch(err){sql.exec('ROLLBACK');throw err}
    },
    close:()=>sql.close()
  };
}
